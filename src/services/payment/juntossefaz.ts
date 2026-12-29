import type {
  MockOutcome,
  PaymentRequest,
  PaymentResult,
} from "../../types/checkout";
import type { PaymentGateway } from "./types";

const configurationError =
  "Juntos Se Faz Staging exige um Bearer token privado e não oferece SDK client-side. Além disso, o endpoint foi verificado via OPTIONS e bloqueia CORS com cross-origin-resource-policy: same-origin. Sem back-end/proxy neste projeto, use VITE_PAYMENT_MODE=mock.";

type JuntosSeFazStatus = "pending" | "approved" | "declined" | "failed";

interface JuntosSeFazPayload {
  amount: number;
  currency: "BRL";
  reference: string;
  method: "pix" | "card";
  description: string;
  name: string;
  email: string;
  status?: JuntosSeFazStatus;
}

interface JuntosSeFazResponse {
  id?: string;
  status?: string;
  pix_code?: string;
  code?: string;
  message?: string;
}

const outcomeStatus: Partial<Record<MockOutcome, JuntosSeFazStatus>> = {
  succeeded: "approved",
  initiated: "pending",
  cancelled: "declined",
  failed: "failed",
};

export function buildJuntosSeFazPayload(
  request: PaymentRequest,
): JuntosSeFazPayload {
  const status = request.buyer.mockOutcome
    ? outcomeStatus[request.buyer.mockOutcome]
    : undefined;

  return {
    amount: request.totalCents / 100,
    currency: "BRL",
    reference: request.product.id,
    method: request.buyer.paymentMethod,
    description: request.product.description,
    name: request.buyer.fullName,
    email: request.buyer.email,
    ...(status ? { status } : {}),
  };
}

function getResponseBody(body: unknown): JuntosSeFazResponse {
  return typeof body === "object" && body !== null
    ? (body as JuntosSeFazResponse)
    : {};
}

function errorMessage(statusCode: number, body: JuntosSeFazResponse) {
  const messages: Record<number, string> = {
    400: "A Juntos Se Faz rejeitou a requisição. Confira os dados enviados.",
    401: "Token Bearer inválido ou ausente na Juntos Se Faz.",
    404: "Endpoint da Juntos Se Faz não encontrado.",
    413: "A requisição enviada para a Juntos Se Faz é grande demais.",
    422: "O valor enviado foi rejeitado pela Juntos Se Faz.",
    429: "Limite de requisições da Juntos Se Faz atingido. Tente novamente depois.",
    500: "A Juntos Se Faz encontrou um erro interno ao processar a requisição.",
    503: "O ambiente de staging da Juntos Se Faz está indisponível no momento.",
  };

  return (
    body.message ||
    messages[statusCode] ||
    "Erro ao comunicar com a Juntos Se Faz."
  );
}

export function mapJuntosSeFazResponse(
  statusCode: number,
  body: unknown,
): PaymentResult {
  const response = getResponseBody(body);
  const statusMap: Record<string, PaymentResult["status"]> = {
    pending: "initiated",
    approved: "succeeded",
    declined: "failed",
    failed: "failed",
  };
  const status =
    statusCode === 201
      ? (statusMap[response.status || "pending"] ?? "initiated")
      : undefined;

  if (!status) {
    return {
      status: "failed",
      mode: "sandbox",
      message: errorMessage(statusCode, response),
      referenceId: response.id,
      pixCode: response.pix_code,
      code: response.code,
    };
  }

  return {
    status,
    mode: "sandbox",
    message:
      status === "succeeded"
        ? "Pagamento aprovado pela Juntos Se Faz em ambiente simulado."
        : status === "initiated"
          ? "Pagamento iniciado pela Juntos Se Faz. Aguardando confirmação."
          : "A Juntos Se Faz recusou o pagamento.",
    referenceId: response.id,
    pixCode: response.pix_code,
  };
}

export function createJuntosSeFazGateway(): PaymentGateway {
  return {
    mode: "sandbox",
    providerName: "Juntos Se Faz (Staging)",
    requiresSdkLoad: false,
    configurationError,
    pay: async () => ({
      status: "failed",
      mode: "sandbox",
      message: configurationError,
      code: "JUNTOS_SE_FAZ_BROWSER_BLOCKED",
    }),
  };
}
