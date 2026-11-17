import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaystackGateway } from './gateways/paystack.gateway';
import { InitializeOrderDto } from './dto/initialize-order.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { PricingPlanType, PaymentStatus, CreditLedgerAction } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paystackGateway: PaystackGateway,
  ) {}

  /**
   * Seed default commercial plans if none exist
   */
  async seedDefaultPlans(): Promise<void> {
    const count = await this.prisma.pricingPlan.count();
    if (count > 0) return;

    this.logger.log('Seeding default commercial issuance pricing plans...');
    const defaults = [
      {
        code: 'PAY_PER_CERT',
        name: 'Single Certificate Issuance',
        description: 'Pay on-demand per single credential issuance and Sepolia anchoring.',
        type: PricingPlanType.PAY_PER_CERTIFICATE,
        priceAmount: 1500.0, // 1,500 NGN
        currency: 'NGN',
        creditAmount: 1,
      },
      {
        code: 'BUNDLE_STARTER_50',
        name: 'Starter Bundle (50 Credits)',
        description: 'Prepaid 50 certificates bundle with priority anchoring.',
        type: PricingPlanType.PREPAID_CREDIT_BUNDLE,
        priceAmount: 50000.0, // 50,000 NGN (1,000 NGN/cert)
        currency: 'NGN',
        creditAmount: 50,
      },
      {
        code: 'BUNDLE_GROWTH_250',
        name: 'Growth Bundle (250 Credits)',
        description: 'High-volume issuance bundle for universities and bootcamps.',
        type: PricingPlanType.PREPAID_CREDIT_BUNDLE,
        priceAmount: 187500.0, // 187,500 NGN (750 NGN/cert)
        currency: 'NGN',
        creditAmount: 250,
      },
    ];

    for (const plan of defaults) {
      await this.prisma.pricingPlan.create({ data: plan });
    }
  }

  /**
   * Get all active pricing plans
   */
  async getPricingPlans() {
    await this.seedDefaultPlans();
    return this.prisma.pricingPlan.findMany({
      where: { isActive: true },
      orderBy: { priceAmount: 'asc' },
    });
  }

  /**
   * Create or update a custom pricing plan (Admin only)
   */
  async createPricingPlan(dto: CreatePlanDto) {
    const existing = await this.prisma.pricingPlan.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException(`Pricing plan code '${dto.code}' already exists`);
    }

    return this.prisma.pricingPlan.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description,
        type: dto.type,
        priceAmount: dto.priceAmount,
        currency: dto.currency || 'NGN',
        creditAmount: dto.creditAmount,
        metadata: dto.metadata || {},
      },
    });
  }

  /**
   * Get credit account balance and ledger entries for an issuer profile
   */
  async getCreditAccount(issuerProfileId: string) {
    let account = await this.prisma.creditAccount.findUnique({
      where: { issuerProfileId },
      include: {
        ledgerEntries: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!account) {
      account = await this.prisma.creditAccount.create({
        data: {
          issuerProfileId,
          balance: 0,
          lifetimeGranted: 0,
          lifetimeUsed: 0,
        },
        include: {
          ledgerEntries: true,
        },
      });
    }

    return account;
  }

  /**
   * Initialize a commercial issuance order
   */
  async initializeOrder(
    issuerProfileId: string,
    customerEmail: string,
    dto: InitializeOrderDto,
  ) {
    const plan = await this.prisma.pricingPlan.findUnique({
      where: { code: dto.planCode },
    });
    if (!plan || !plan.isActive) {
      throw new NotFoundException(`Pricing plan '${dto.planCode}' not found or inactive`);
    }

    // Idempotency key handling
    const idempotencyKey =
      dto.idempotencyKey || `idem_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;

    const existingOrder = await this.prisma.issuanceOrder.findUnique({
      where: { idempotencyKey },
    });
    if (existingOrder) {
      return {
        orderId: existingOrder.id,
        orderNumber: existingOrder.orderNumber,
        paymentReference: existingOrder.paymentReference,
        authorizationUrl: `https://checkout.paystack.com/mock/${existingOrder.paymentReference}`,
        amount: Number(existingOrder.amount),
        currency: existingOrder.currency,
      };
    }

    const orderNumber = `ORD-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const paymentReference = `VC_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    const amountInKobo = Math.round(Number(plan.priceAmount) * 100);

    const initResult = await this.paystackGateway.initializePayment({
      email: customerEmail,
      amountInKoboOrCents: amountInKobo,
      reference: paymentReference,
      currency: plan.currency,
      callbackUrl: dto.callbackUrl,
      metadata: {
        issuerProfileId,
        orderNumber,
        planCode: plan.code,
      },
    });

    const order = await this.prisma.issuanceOrder.create({
      data: {
        orderNumber,
        issuerProfileId,
        planId: plan.id,
        amount: plan.priceAmount,
        currency: plan.currency,
        creditAmount: plan.creditAmount,
        status: PaymentStatus.PENDING,
        paymentProvider: this.paystackGateway.providerName,
        paymentReference,
        idempotencyKey,
        metadata: {
          accessCode: initResult.accessCode,
        },
      },
    });

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentReference: order.paymentReference,
      authorizationUrl: initResult.authorizationUrl,
      amount: Number(order.amount),
      currency: order.currency,
    };
  }

  /**
   * Verify an order payment and credit the issuer account
   */
  async verifyOrderPayment(paymentReference: string) {
    const order = await this.prisma.issuanceOrder.findUnique({
      where: { paymentReference },
      include: { issuerProfile: true, plan: true },
    });

    if (!order) {
      throw new NotFoundException(`Order with payment reference '${paymentReference}' not found`);
    }

    if (order.status === PaymentStatus.SUCCESS) {
      return { message: 'Order already fulfilled and credited', order };
    }

    const verifyResult = await this.paystackGateway.verifyPayment(paymentReference);
    if (!verifyResult.isSuccessful) {
      await this.prisma.issuanceOrder.update({
        where: { id: order.id },
        data: {
          status: PaymentStatus.FAILED,
          metadata: { verifyResponse: verifyResult.rawResponse },
        },
      });
      throw new BadRequestException('Payment verification failed on the payment gateway');
    }

    // Execute atomic credit deposit inside a database transaction
    const updated = await this.prisma.$transaction(async (tx) => {
      // 1. Mark order as SUCCESS
      const successfulOrder = await tx.issuanceOrder.update({
        where: { id: order.id },
        data: {
          status: PaymentStatus.SUCCESS,
          paidAt: verifyResult.paidAt || new Date(),
          metadata: { verifyResponse: verifyResult.rawResponse },
        },
      });

      // 2. Fetch or create credit account
      let account = await tx.creditAccount.findUnique({
        where: { issuerProfileId: order.issuerProfileId },
      });
      if (!account) {
        account = await tx.creditAccount.create({
          data: {
            issuerProfileId: order.issuerProfileId,
            balance: 0,
            lifetimeGranted: 0,
            lifetimeUsed: 0,
          },
        });
      }

      // 3. Increment balance
      const newBalance = account.balance + order.creditAmount;
      const updatedAccount = await tx.creditAccount.update({
        where: { id: account.id },
        data: {
          balance: newBalance,
          lifetimeGranted: account.lifetimeGranted + order.creditAmount,
        },
      });

      // 4. Record credit ledger entry
      await tx.creditLedgerEntry.create({
        data: {
          accountId: account.id,
          amount: order.creditAmount,
          balanceAfter: newBalance,
          action: CreditLedgerAction.PURCHASE,
          referenceId: order.id,
          notes: `Purchased ${order.plan.name} (${order.orderNumber})`,
        },
      });

      return { order: successfulOrder, creditAccount: updatedAccount };
    });

    return {
      message: 'Payment verified and credits successfully credited',
      ...updated,
    };
  }

  /**
   * Handle incoming Paystack webhook payload
   */
  async handlePaystackWebhook(signature: string, rawBody: string, payload: any) {
    const isValid = this.paystackGateway.verifyWebhookSignature(signature, rawBody);
    if (!isValid) {
      this.logger.warn('Invalid Paystack webhook signature rejected');
      throw new BadRequestException('Invalid webhook signature');
    }

    const event = payload?.event;
    const data = payload?.data;
    if (event === 'charge.success' && data?.reference) {
      this.logger.log(`Handling charge.success webhook for reference: ${data.reference}`);
      try {
        await this.verifyOrderPayment(data.reference);
      } catch (err: any) {
        this.logger.error(`Webhook fulfillment error: ${err.message}`);
      }
    }

    return { received: true };
  }

  /**
   * Get order history for an issuer
   */
  async getOrderHistory(issuerProfileId: string) {
    return this.prisma.issuanceOrder.findMany({
      where: { issuerProfileId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
