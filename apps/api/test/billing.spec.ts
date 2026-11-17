import { Test, TestingModule } from '@nestjs/testing';
import { BillingService } from '../src/modules/billing/billing.service';
import { PaystackGateway } from '../src/modules/billing/gateways/paystack.gateway';
import { PrismaService } from '../src/prisma/prisma.service';
import { PricingPlanType, PaymentStatus, CreditLedgerAction } from '@prisma/client';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('BillingService Unit Tests (Phase 5: Commercial Pricing & Credit Ledger)', () => {
  let service: BillingService;
  let prisma: any;
  let paystackGateway: any;

  const mockIssuerProfileId = 'issuer-profile-uuid-1';
  const mockPlan = {
    id: 'plan-uuid-1',
    code: 'BUNDLE_STARTER_50',
    name: 'Starter Bundle (50 Credits)',
    type: PricingPlanType.PREPAID_CREDIT_BUNDLE,
    priceAmount: 50000.0,
    currency: 'NGN',
    creditAmount: 50,
    isActive: true,
  };

  beforeEach(async () => {
    prisma = {
      pricingPlan: {
        count: jest.fn().mockResolvedValue(1),
        findMany: jest.fn().mockResolvedValue([mockPlan]),
        findUnique: jest.fn().mockImplementation(({ where }) => {
          if (where.code === 'BUNDLE_STARTER_50') return Promise.resolve(mockPlan);
          return Promise.resolve(null);
        }),
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'new-plan-id', ...data })),
      },
      creditAccount: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'acc-uuid-1',
          issuerProfileId: mockIssuerProfileId,
          balance: 10,
          lifetimeGranted: 10,
          lifetimeUsed: 0,
          ledgerEntries: [],
        }),
        create: jest.fn().mockResolvedValue({
          id: 'acc-uuid-1',
          issuerProfileId: mockIssuerProfileId,
          balance: 0,
          lifetimeGranted: 0,
          lifetimeUsed: 0,
          ledgerEntries: [],
        }),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve({
          id: 'acc-uuid-1',
          ...data,
        })),
      },
      issuanceOrder: {
        findUnique: jest.fn().mockImplementation(({ where }) => {
          if (where.paymentReference === 'VC_VALID_REF') {
            return Promise.resolve({
              id: 'order-uuid-1',
              orderNumber: 'ORD-2026-ABCD',
              issuerProfileId: mockIssuerProfileId,
              planId: mockPlan.id,
              plan: mockPlan,
              amount: mockPlan.priceAmount,
              currency: 'NGN',
              creditAmount: 50,
              status: PaymentStatus.PENDING,
              paymentReference: 'VC_VALID_REF',
              idempotencyKey: 'idem-1',
            });
          }
          return Promise.resolve(null);
        }),
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'order-new-id', ...data })),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'order-uuid-1', ...data })),
        findMany: jest.fn().mockResolvedValue([]),
      },
      creditLedgerEntry: {
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'ledger-new-id', ...data })),
      },
      $transaction: jest.fn().mockImplementation(async (callback) => {
        return callback(prisma);
      }),
    };

    paystackGateway = {
      providerName: 'PAYSTACK',
      initializePayment: jest.fn().mockResolvedValue({
        authorizationUrl: 'https://checkout.paystack.com/mock/VC_REF_123',
        accessCode: 'acc_VC_REF_123',
        reference: 'VC_REF_123',
      }),
      verifyPayment: jest.fn().mockResolvedValue({
        isSuccessful: true,
        reference: 'VC_VALID_REF',
        amount: 5000000,
        currency: 'NGN',
        paidAt: new Date(),
        rawResponse: { status: 'success' },
      }),
      verifyWebhookSignature: jest.fn().mockImplementation((sig) => sig === 'valid_sha512_hash'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: PrismaService, useValue: prisma },
        { provide: PaystackGateway, useValue: paystackGateway },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  describe('Pricing Plans', () => {
    it('should return active pricing plans', async () => {
      const plans = await service.getPricingPlans();
      expect(plans).toHaveLength(1);
      expect(plans[0].code).toBe('BUNDLE_STARTER_50');
    });

    it('should create custom plan if code is unique', async () => {
      const newPlan = await service.createPricingPlan({
        code: 'BUNDLE_CUSTOM',
        name: 'Custom Tier',
        type: PricingPlanType.PAY_PER_CERTIFICATE,
        priceAmount: 1200,
        currency: 'NGN',
        creditAmount: 1,
      });
      expect(newPlan.code).toBe('BUNDLE_CUSTOM');
      expect(prisma.pricingPlan.create).toHaveBeenCalled();
    });
  });

  describe('Order Initialization', () => {
    it('should initialize order with idempotency check and gateway initialization', async () => {
      const res = await service.initializeOrder(mockIssuerProfileId, 'admin@uni.edu.ng', {
        planCode: 'BUNDLE_STARTER_50',
      });

      expect(res.paymentReference).toBeDefined();
      expect(res.authorizationUrl).toContain('checkout.paystack.com');
      expect(prisma.issuanceOrder.create).toHaveBeenCalled();
      expect(paystackGateway.initializePayment).toHaveBeenCalled();
    });

    it('should throw NotFoundException if plan does not exist', async () => {
      await expect(
        service.initializeOrder(mockIssuerProfileId, 'admin@uni.edu.ng', {
          planCode: 'NON_EXISTENT_PLAN',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('Order Verification & Atomic Credit Deposit', () => {
    it('should verify payment and credit the account inside database transaction', async () => {
      const result = await service.verifyOrderPayment('VC_VALID_REF');

      expect(result.message).toContain('Payment verified and credits successfully credited');
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.issuanceOrder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: PaymentStatus.SUCCESS }),
        }),
      );
      expect(prisma.creditAccount.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ balance: 60 }), // 10 initial + 50 granted
        }),
      );
      expect(prisma.creditLedgerEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            amount: 50,
            balanceAfter: 60,
            action: CreditLedgerAction.PURCHASE,
          }),
        }),
      );
    });

    it('should throw BadRequestException if gateway reports unconfirmed payment', async () => {
      paystackGateway.verifyPayment.mockResolvedValueOnce({
        isSuccessful: false,
        reference: 'VC_VALID_REF',
        amount: 0,
        currency: 'NGN',
        rawResponse: { status: 'failed' },
      });

      await expect(service.verifyOrderPayment('VC_VALID_REF')).rejects.toThrow(BadRequestException);
      expect(prisma.issuanceOrder.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: PaymentStatus.FAILED }),
        }),
      );
    });
  });

  describe('Webhook Ingestion & Signature Verification', () => {
    it('should reject invalid webhook signature with BadRequestException', async () => {
      await expect(
        service.handlePaystackWebhook('invalid_sig', '{}', {}),
      ).rejects.toThrow(BadRequestException);
    });

    it('should process charge.success event for valid webhook', async () => {
      const res = await service.handlePaystackWebhook(
        'valid_sha512_hash',
        JSON.stringify({ event: 'charge.success', data: { reference: 'VC_VALID_REF' } }),
        { event: 'charge.success', data: { reference: 'VC_VALID_REF' } },
      );

      expect(res.received).toBe(true);
      expect(paystackGateway.verifyPayment).toHaveBeenCalledWith('VC_VALID_REF');
    });
  });
});
