import { paymentEnv } from "./env";
import { mockGateway } from "./mock";
import { createPagsmileGateway } from "./pagsmile";
import type { PaymentGateway } from "./types";

export function createPaymentGateway(): PaymentGateway {
  if (paymentEnv.mode === "sandbox" && paymentEnv.provider === "pagsmile") {
    return createPagsmileGateway(paymentEnv.pagsmile);
  }

  return mockGateway;
}

export { paymentEnv };
