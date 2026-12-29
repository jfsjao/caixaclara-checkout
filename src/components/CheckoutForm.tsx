import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { checkoutSchema, type CheckoutSchemaInput } from "../schemas/checkout";
import type { Product } from "../types/checkout";
import { formatCurrencyBRL, maskCpf, maskPhone } from "../utils/format";
import { Button } from "./ui/Button";

interface CheckoutFormProps {
  product: Product;
  busy: boolean;
  mode: "mock" | "sandbox";
  initialValues?: CheckoutSchemaInput;
  onDraftChange?: (data: CheckoutSchemaInput) => void;
  onSubmit: (data: CheckoutSchemaInput) => void;
}

export function CheckoutForm({
  product,
  busy,
  mode,
  initialValues,
  onDraftChange,
  onSubmit,
}: CheckoutFormProps) {
  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutSchemaInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "pix",
      mockOutcome: "succeeded",
      ...initialValues,
    },
  });

  function draftChange() {
    if (onDraftChange) {
      onDraftChange(getValues());
    }
  }

  return (
    <form
      className="checkout-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <h2>Seus dados</h2>
      <label htmlFor="fullName">
        Nome completo
        <input
          id="fullName"
          autoComplete="name"
          {...register("fullName", { onChange: draftChange })}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
          aria-errormessage={errors.fullName ? "fullName-error" : undefined}
          placeholder="João da Silva"
        />
        {errors.fullName && (
          <small id="fullName-error">{errors.fullName.message}</small>
        )}
      </label>
      <label htmlFor="email">
        E-mail
        <input
          id="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...register("email", { onChange: draftChange })}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-errormessage={errors.email ? "email-error" : undefined}
          placeholder="voce@email.com"
        />
        {errors.email && <small id="email-error">{errors.email.message}</small>}
      </label>
      <div className="form-grid">
        <label htmlFor="cpf">
          CPF
          <input
            id="cpf"
            autoComplete="off"
            inputMode="numeric"
            placeholder="000.000.000-00"
            aria-invalid={Boolean(errors.cpf)}
            aria-describedby={errors.cpf ? "cpf-error" : undefined}
            aria-errormessage={errors.cpf ? "cpf-error" : undefined}
            {...register("cpf", {
              onChange: (event) => {
                event.target.value = maskCpf(event.target.value);
                draftChange();
              },
            })}
          />
          {errors.cpf && <small id="cpf-error">{errors.cpf.message}</small>}
        </label>
        <label htmlFor="phone">
          Telefone
          <input
            id="phone"
            autoComplete="tel"
            inputMode="numeric"
            placeholder="(00) 00000-0000"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            aria-errormessage={errors.phone ? "phone-error" : undefined}
            {...register("phone", {
              onChange: (event) => {
                event.target.value = maskPhone(event.target.value);
                draftChange();
              },
            })}
          />
          {errors.phone && (
            <small id="phone-error">{errors.phone.message}</small>
          )}
        </label>
      </div>
      <fieldset>
        <legend>Forma de pagamento</legend>
        <label className="choice" htmlFor="pix">
          <input
            id="pix"
            type="radio"
            value="pix"
            {...register("paymentMethod", { onChange: draftChange })}
          />{" "}
          Pix
        </label>
        <label className="choice" htmlFor="card">
          <input
            id="card"
            type="radio"
            value="card"
            {...register("paymentMethod", { onChange: draftChange })}
          />{" "}
          Cartão
        </label>
      </fieldset>
      {mode === "mock" && (
        <label htmlFor="mockOutcome">
          Retorno da demonstração
          <select
            id="mockOutcome"
            {...register("mockOutcome", { onChange: draftChange })}
          >
            <option value="succeeded">Sucesso</option>
            <option value="initiated">Iniciado / pendente</option>
            <option value="cancelled">Cancelado</option>
            <option value="failed">Falha</option>
          </select>
        </label>
      )}
      <div
        className="mobile-order-note"
        aria-label="Resumo do pacote selecionado"
      >
        <span>{product.name}</span>
        <strong>{formatCurrencyBRL(product.priceCents)}</strong>
      </div>
      <Button type="submit" isLoading={busy}>
        Pagar {formatCurrencyBRL(product.priceCents)}
      </Button>
    </form>
  );
}
