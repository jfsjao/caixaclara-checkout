import { paymentEnv, type PaymentEnvironment } from "./env";
import { mockGateway } from "./mock";
import { createPagsmileGateway } from "./pagsmile";
import type { PaymentGateway } from "./types";

export function createPaymentGateway(
  environment: PaymentEnvironment = paymentEnv,
): PaymentGateway {
  if (environment.mode !== "sandbox") return mockGateway;

  if (environment.provider === "pagsmile") {
    return createPagsmileGateway(environment.pagsmile);
  }

  return {
    mode: "sandbox",
    providerName: "Juntos Se Faz",
    requiresSdkLoad: false,
    configurationError:
      "O adapter Juntos Se Faz ainda não foi implementado. Use VITE_PAYMENT_MODE=mock ou VITE_PAYMENT_PROVIDER=pagsmile.",
    pay: async () => ({
      status: "failed",
      mode: "sandbox",
      message:
        "O adapter Juntos Se Faz ainda não foi implementado. Use o modo mock ou Pagsmile.",
      code: "JUNTOS_SE_FAZ_NOT_IMPLEMENTED",
    }),
  };
}

export { paymentEnv };
