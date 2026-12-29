import { describe, expect, it } from "vitest";
import { createPaymentGateway } from "../services/payment";

const emptyPagsmile = {
  environment: "sandbox",
  region: "BRA",
};

describe("payment gateway factory", () => {
  it("does not silently fall back to mock for Juntos Se Faz", () => {
    const gateway = createPaymentGateway({
      mode: "sandbox",
      provider: "juntossefaz",
      pagsmile: emptyPagsmile,
    });

    expect(gateway.mode).toBe("sandbox");
    expect(gateway.requiresSdkLoad).toBe(false);
    expect(gateway.providerName).toBe("Juntos Se Faz (Staging)");
    expect(gateway.configurationError).toContain("Bearer token privado");
    expect(gateway.configurationError).toContain("CORS");
  });

  it("reports missing public Pagsmile configuration", () => {
    const gateway = createPaymentGateway({
      mode: "sandbox",
      provider: "pagsmile",
      pagsmile: emptyPagsmile,
    });

    expect(gateway.mode).toBe("sandbox");
    expect(gateway.configurationError).toContain("VITE_PAGSMILE_APP_ID");
    expect(gateway.configurationError).toContain("prepay_id");
  });
});
