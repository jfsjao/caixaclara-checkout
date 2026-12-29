import { describe, expect, it } from "vitest";
import { products } from "../data/products";
import {
  buildJuntosSeFazPayload,
  createJuntosSeFazGateway,
  mapJuntosSeFazResponse,
} from "../services/payment/juntossefaz";
import type { PaymentRequest } from "../types/checkout";

const request: PaymentRequest = {
  product: products[0],
  totalCents: products[0].priceCents,
  buyer: {
    fullName: "João Silva",
    email: "joao@example.com",
    cpf: "529.982.247-25",
    phone: "(16) 99999-9999",
    paymentMethod: "pix",
    mockOutcome: "initiated",
  },
};

describe("adapter Juntos Se Faz", () => {
  it("monta o payload no formato da API", () => {
    expect(buildJuntosSeFazPayload(request)).toEqual({
      amount: 49,
      currency: "BRL",
      reference: "essencial",
      method: "pix",
      description: products[0].description,
      name: "João Silva",
      email: "joao@example.com",
      status: "pending",
    });
  });

  it("mapeia pagamento pendente com código Pix", () => {
    expect(
      mapJuntosSeFazResponse(201, {
        id: "pay_123",
        status: "pending",
        pix_code: "SIMULATED_PIX_NOT_PAYABLE_pay_123",
      }),
    ).toMatchObject({
      status: "initiated",
      mode: "sandbox",
      referenceId: "pay_123",
      pixCode: "SIMULATED_PIX_NOT_PAYABLE_pay_123",
    });
  });

  it.each([
    ["approved", "succeeded"],
    ["declined", "failed"],
    ["failed", "failed"],
  ])("mapeia status %s", (remoteStatus, expectedStatus) => {
    expect(
      mapJuntosSeFazResponse(201, { id: "pay_123", status: remoteStatus }),
    ).toMatchObject({ status: expectedStatus, referenceId: "pay_123" });
  });

  it.each([
    [401, "Token Bearer"],
    [422, "valor"],
    [429, "Limite"],
    [503, "indisponível"],
  ])("mapeia erro HTTP %s", (statusCode, expectedMessage) => {
    expect(mapJuntosSeFazResponse(statusCode, {})).toMatchObject({
      status: "failed",
      mode: "sandbox",
      message: expect.stringContaining(expectedMessage),
    });
  });

  it("expõe a limitação real do gateway no navegador", () => {
    const gateway = createJuntosSeFazGateway();

    expect(gateway.mode).toBe("sandbox");
    expect(gateway.requiresSdkLoad).toBe(false);
    expect(gateway.configurationError).toContain("Bearer token privado");
    expect(gateway.configurationError).toContain("CORS");
  });
});
