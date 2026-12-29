export type PaymentMethod = "pix" | "card";
export type MockOutcome = "succeeded" | "initiated" | "cancelled" | "failed";
export type CheckoutStatus =
  | "idle"
  | "processing"
  | "initiated"
  | "succeeded"
  | "cancelled"
  | "failed";

export interface Product {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  features: string[];
  badge?: string;
}

export interface BuyerFormData {
  fullName: string;
  email: string;
  cpf: string;
  phone: string;
  paymentMethod: PaymentMethod;
  mockOutcome?: MockOutcome;
}

export interface PaymentRequest {
  product: Product;
  buyer: BuyerFormData;
  totalCents: number;
}

export interface PaymentResult {
  status: Exclude<CheckoutStatus, "idle" | "processing">;
  mode: "mock" | "sandbox";
  message: string;
  referenceId?: string;
  pixCode?: string;
  code?: string;
}
