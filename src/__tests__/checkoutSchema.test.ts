import { describe, expect, it } from "vitest";
import { checkoutSchema } from "../schemas/checkout";
import { formatCurrencyBRL, isValidCpf } from "../utils/format";

describe("checkout validation", () => {
  it("validates a CPF and rejects repeated digits", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("111.111.111-11")).toBe(false);
  });

  it("formats Brazilian currency from cents", () => {
    expect(formatCurrencyBRL(4990)).toBe("R$ 49,90");
  });

  it("requires complete buyer data", () => {
    const result = checkoutSchema.safeParse({
      fullName: "João Silva",
      email: "joao@example.com",
      cpf: "529.982.247-25",
      phone: "(16) 99999-9999",
      paymentMethod: "pix",
    });
    expect(result.success).toBe(true);
  });
});
