import { paymentEnv, type PaymentEnvironment } from "./env";
import { mockGateway } from "./mock";
import { createPagsmileGateway } from "./pagsmile";
import { createJuntosSeFazGateway } from "./juntossefaz";
import type { PaymentGateway } from "./types";

export function createPaymentGateway(
  environment: PaymentEnvironment = paymentEnv,
): PaymentGateway {
  if (environment.mode !== "sandbox") return mockGateway;

  if (environment.provider === "pagsmile") {
    return createPagsmileGateway(environment.pagsmile);
  }

  return createJuntosSeFazGateway();
}

export { paymentEnv };
