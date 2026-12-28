import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { checkoutReducer, useCheckout } from "../hooks/useCheckout";
import type { PaymentGateway } from "../services/payment/types";
import type { Product } from "../types/checkout";

const product: Product = {
  id: "essencial",
  name: "Essencial",
  description: "Pacote CaixaClara",
  priceCents: 4900,
  features: ["Planilha"],
};

const request = {
  product,
  buyer: {
    fullName: "João Silva",
    email: "joao@example.com",
    cpf: "529.982.247-25",
    phone: "16999999999",
    paymentMethod: "pix" as const,
  },
  totalCents: 4900,
};

function result(status: "succeeded" | "initiated" | "cancelled" | "failed") {
  return { status, mode: "mock" as const, message: `Resultado ${status}` };
}

function gateway(overrides: Partial<PaymentGateway> = {}): PaymentGateway {
  return {
    mode: "mock",
    providerName: "Teste",
    pay: vi.fn(async () => result("succeeded")),
    ...overrides,
  };
}

describe("checkoutReducer", () => {
  it.each(["succeeded", "initiated", "cancelled", "failed"] as const)(
    "transiciona para %s",
    (status) => {
      const next = checkoutReducer(
        { status: "processing" },
        { type: "RESULT", result: result(status) },
      );

      expect(next.status).toBe(status);
      expect(next.result?.status).toBe(status);
    },
  );

  it("reseta o estado", () => {
    expect(
      checkoutReducer(
        { status: "succeeded", result: result("succeeded") },
        { type: "RESET" },
      ),
    ).toEqual({ status: "idle" });
  });
});

describe("useCheckout", () => {
  it("transforma exceção do adapter em falha amigável", async () => {
    const currentGateway = gateway({
      pay: vi.fn(async () => {
        throw new Error("network");
      }),
    });
    const { result: hook } = renderHook(() => useCheckout(currentGateway));

    await act(async () => hook.current.submitPayment(request));

    expect(hook.current.state.status).toBe("failed");
    expect(hook.current.state.result?.message).toContain("Tente novamente");
  });

  it("bloqueia clique duplo enquanto processa", async () => {
    let resolvePayment:
      | ((value: ReturnType<typeof result>) => void)
      | undefined;
    const pay = vi.fn(
      () =>
        new Promise<ReturnType<typeof result>>((resolve) => {
          resolvePayment = resolve;
        }),
    );
    const { result: hook } = renderHook(() => useCheckout(gateway({ pay })));

    act(() => {
      void hook.current.submitPayment(request);
      void hook.current.submitPayment(request);
    });

    expect(pay).toHaveBeenCalledTimes(1);
    resolvePayment?.(result("succeeded"));
    await waitFor(() => expect(hook.current.state.status).toBe("succeeded"));
  });

  it("retorna erro de configuração sem chamar o adapter", async () => {
    const pay = vi.fn();
    const { result: hook } = renderHook(() =>
      useCheckout(
        gateway({
          configurationError: "Configuração ausente",
          pay,
        }),
      ),
    );

    await act(async () => hook.current.submitPayment(request));

    expect(hook.current.state.status).toBe("failed");
    expect(hook.current.state.result?.message).toBe("Configuração ausente");
    expect(pay).not.toHaveBeenCalled();
  });

  it("reseta o resultado após nova tentativa", async () => {
    const { result: hook } = renderHook(() => useCheckout(gateway()));

    await act(async () => hook.current.submitPayment(request));
    expect(hook.current.state.status).toBe("succeeded");

    act(() => hook.current.reset());
    expect(hook.current.state.status).toBe("idle");
  });
});
