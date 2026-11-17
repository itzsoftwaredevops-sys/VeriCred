import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import {
  IPaymentGateway,
  PaymentGatewayInitializeOptions,
  PaymentGatewayInitializeResult,
  PaymentGatewayVerifyResult,
} from './payment-gateway.interface';

@Injectable()
export class PaystackGateway implements IPaymentGateway {
  readonly providerName = 'PAYSTACK';
  private readonly logger = new Logger(PaystackGateway.name);
  private readonly secretKey: string;
  private readonly baseUrl = 'https://api.paystack.co';

  constructor(private readonly config: ConfigService) {
    this.secretKey = this.config.get<string>('PAYSTACK_SECRET_KEY') || 'sk_test_mock_paystack_secret_key';
  }

  async initializePayment(
    options: PaymentGatewayInitializeOptions,
  ): Promise<PaymentGatewayInitializeResult> {
    // If running in local test mode or no live secret configured, provide an offline mock checkout URL
    if (this.secretKey.startsWith('sk_test_mock_') || process.env.NODE_ENV === 'test') {
      this.logger.log(`[PaystackMock] Initializing simulated transaction for ${options.reference}`);
      return {
        authorizationUrl: `https://checkout.paystack.com/mock/${options.reference}`,
        accessCode: `acc_${options.reference}`,
        reference: options.reference,
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: options.email,
          amount: options.amountInKoboOrCents,
          reference: options.reference,
          currency: options.currency,
          callback_url: options.callbackUrl,
          metadata: options.metadata,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.status) {
        throw new Error(data.message || 'Failed to initialize Paystack transaction');
      }

      return {
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        reference: data.data.reference,
      };
    } catch (err: any) {
      this.logger.error(`Paystack initialization failed: ${err.message}`);
      throw err;
    }
  }

  async verifyPayment(reference: string): Promise<PaymentGatewayVerifyResult> {
    if (this.secretKey.startsWith('sk_test_mock_') || process.env.NODE_ENV === 'test') {
      this.logger.log(`[PaystackMock] Simulating successful verification for ${reference}`);
      return {
        isSuccessful: true,
        reference,
        amount: 2500000, // 25,000 NGN in kobo
        currency: 'NGN',
        paidAt: new Date(),
        rawResponse: { status: 'success', reference, gateway_response: 'Successful Mock Verification' },
      };
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
          },
        },
      );

      const data = await response.json();
      if (!response.ok || !data.status) {
        return {
          isSuccessful: false,
          reference,
          amount: 0,
          currency: 'NGN',
          rawResponse: data,
        };
      }

      const tx = data.data;
      const isSuccessful = tx.status === 'success';

      return {
        isSuccessful,
        reference: tx.reference,
        amount: tx.amount,
        currency: tx.currency,
        paidAt: tx.paid_at ? new Date(tx.paid_at) : undefined,
        rawResponse: tx,
      };
    } catch (err: any) {
      this.logger.error(`Paystack verification failed: ${err.message}`);
      return {
        isSuccessful: false,
        reference,
        amount: 0,
        currency: 'NGN',
        rawResponse: { error: err.message },
      };
    }
  }

  verifyWebhookSignature(signature: string, rawBody: string): boolean {
    if (!signature || !rawBody) return false;
    const computed = crypto.createHmac('sha512', this.secretKey).update(rawBody).digest('hex');
    return computed === signature;
  }
}
