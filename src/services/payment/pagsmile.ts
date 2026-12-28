import { onlyDigits } from "../../utils/format";
import type { PaymentRequest } from "../../types/checkout";
import type { PaymentGateway } from "./types";

const SDK_URL =
  "https://checkout.pagsmile.com/public/pagsmileSDK/outboundlibs/pagsmileSDK.min.js";
const SDK_TIMEOUT_MS = 10_000;

interface PagsmileClient {
  createOrder?: (request: PagsmileOrderPayload) => Promise<unknown>;
}

interface PagsmileSdk {
  setPublishableKey: (options: {
    app_id: string;
    public_key: string;
    env: string;
    region_code: string;
    prepay_id: string;
  }) => Promise<PagsmileClient>;
}

interface PagsmileOrderPayload {
  email: string;
  phone: string;
  payer_id: string;
  product_name: string;
  amount: number;
}

declare global {
  interface Window {
    Pagsmile?: PagsmileSdk;
  }
}

interface PagsmileConfig {
  appId?: string;
  publicKey?: string;
  environment: string;
  region: string;
  prepayId?: string;
}

function getConfigurationError(config: PagsmileConfig) {
  const missing = [
    !config.appId && "VITE_PAGSMILE_APP_ID",
    !config.publicKey && "VITE_PAGSMILE_PUBLIC_KEY",
    !config.prepayId && "VITE_PAGSMILE_PREPAY_ID",
  ].filter(Boolean);

  if (missing.length === 0) return undefined;

  return `Configuração Pagsmile incompleta: ${missing.join(", ")}. O prepay_id precisa ser criado server-side porque /trade/create exige security_key. Use VITE_PAYMENT_MODE=mock para a demonstração.`;
}

function loadSdk() {
  if (window.Pagsmile) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SDK_URL}"]`,
    );
    const script = existing || document.createElement("script");
    const timeout = window.setTimeout(() => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      script.remove();
      reject(new Error("Tempo esgotado ao carregar o SDK da Pagsmile."));
    }, SDK_TIMEOUT_MS);

    function onLoad() {
      window.clearTimeout(timeout);
      window.Pagsmile
        ? resolve()
        : reject(new Error("O SDK da Pagsmile não ficou disponível."));
    }

    function onError() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Não foi possível carregar o SDK da Pagsmile."));
    }

    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });

    if (!existing) {
      script.src = SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

export function createPagsmileGateway(config: PagsmileConfig): PaymentGateway {
  const configurationError = getConfigurationError(config);

  return {
    mode: "sandbox",
    providerName: "Pagsmile Sandbox",
    requiresSdkLoad: true,
    configurationError,
    init: configurationError ? undefined : loadSdk,
    async pay(request) {
      if (configurationError) {
        return {
          status: "failed",
          mode: "sandbox",
          message: configurationError,
          code: "PAGSMILE_CONFIGURATION",
        };
      }

      await loadSdk();
      const client = window.Pagsmile;
      if (!client) {
        return {
          status: "failed",
          mode: "sandbox",
          message: "O SDK da Pagsmile não ficou disponível.",
          code: "PAGSMILE_SDK_UNAVAILABLE",
        };
      }

      const clientInstance = await client.setPublishableKey({
        app_id: config.appId!,
        public_key: config.publicKey!,
        env: config.environment,
        region_code: config.region,
        prepay_id: config.prepayId!,
      });

      if (!clientInstance.createOrder) {
        return {
          status: "failed",
          mode: "sandbox",
          message:
            "O SDK da Pagsmile não disponibilizou o fluxo de checkout esperado.",
          code: "PAGSMILE_SDK_API",
        };
      }

      // Confirme postal_code, installments e campos de cartão conforme a modalidade Sandbox.
      const payload: PagsmileOrderPayload = {
        email: request.buyer.email,
        phone: onlyDigits(request.buyer.phone),
        payer_id: onlyDigits(request.buyer.cpf),
        product_name: request.product.name,
        amount: request.totalCents / 100,
      };
      const response = await clientInstance.createOrder(payload);
      const responseStatus =
        typeof response === "object" &&
        response !== null &&
        "status" in response
          ? String(response.status)
          : "initiated";

      if (responseStatus === "success" || responseStatus === "succeeded") {
        return {
          status: "succeeded",
          mode: "sandbox",
          message: "Pagamento aprovado pela Pagsmile.",
        };
      }

      if (responseStatus === "cancelled" || responseStatus === "canceled") {
        return {
          status: "cancelled",
          mode: "sandbox",
          message: "O pagamento foi cancelado.",
        };
      }

      return {
        status: "initiated",
        mode: "sandbox",
        message: "Pagamento iniciado. Aguardando confirmação.",
      };
    },
  };
}
