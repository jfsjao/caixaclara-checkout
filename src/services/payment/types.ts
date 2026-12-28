import type { PaymentRequest, PaymentResult } from "../../types/checkout";

export interface PaymentGateway {
  readonly mode: "mock" | "sandbox";
  readonly providerName: string;
  readonly requiresSdkLoad?: boolean;
  readonly configurationError?: string;
  init?: () => Promise<void>;
  pay(request: PaymentRequest): Promise<PaymentResult>;
}
