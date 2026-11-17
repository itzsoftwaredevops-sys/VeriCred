export interface PaymentGatewayInitializeOptions {
  email: string;
  amountInKoboOrCents: number;
  reference: string;
  currency: string;
  callbackUrl?: string;
  metadata?: Record<string, any>;
}

export interface PaymentGatewayInitializeResult {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export interface PaymentGatewayVerifyResult {
  isSuccessful: boolean;
  reference: string;
  amount: number;
  currency: string;
  paidAt?: Date;
  rawResponse: Record<string, any>;
}

export interface IPaymentGateway {
  readonly providerName: string;
  initializePayment(options: PaymentGatewayInitializeOptions): Promise<PaymentGatewayInitializeResult>;
  verifyPayment(reference: string): Promise<PaymentGatewayVerifyResult>;
  verifyWebhookSignature(signature: string, rawBody: string): boolean;
}
