import { z } from "zod";
import { isValidCpf, onlyDigits } from "../utils/format";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(5, "Informe seu nome completo")
    .refine(
      (value) => value.split(/\s+/).length >= 2,
      "Informe nome e sobrenome",
    ),
  email: z.string().trim().email("Informe um e-mail válido"),
  cpf: z.string().refine(isValidCpf, "Informe um CPF válido"),
  phone: z
    .string()
    .refine(
      (value) => [10, 11].includes(onlyDigits(value).length),
      "Informe um telefone válido",
    ),
  paymentMethod: z.enum(["pix", "card"], {
    message: "Escolha uma forma de pagamento",
  }),
  mockOutcome: z
    .enum(["succeeded", "initiated", "cancelled", "failed"])
    .optional(),
});

export type CheckoutSchemaInput = z.infer<typeof checkoutSchema>;
