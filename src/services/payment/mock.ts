import type { PaymentGateway } from "./types";
import type { PaymentRequest, MockOutcome } from "../../types/checkout";

const messages: Record<MockOutcome, string> = {
  succeeded: "Simulação local concluída (nenhuma cobrança foi realizada).",
  initiated: "Pagamento iniciado. Aguardando confirmação.",
  cancelled: "O pagamento foi cancelado.",
  failed: "Não foi possível concluir o pagamento.",
};

export const mockGateway: PaymentGateway = {
  mode: "mock",
  providerName: "Demonstração local",
  requiresSdkLoad: false,
  async pay(request: PaymentRequest) {
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    const status = request.buyer.mockOutcome || "succeeded";
    const referenceId = `DEMO-${Date.now()}`;
    return {
      status,
      mode: "mock",
      message: messages[status],
      referenceId,
      ...(request.buyer.paymentMethod === "pix" && {
        pixCode: `SIMULATED_PIX_NOT_PAYABLE_${referenceId}`,
      }),
    };
  },
};
