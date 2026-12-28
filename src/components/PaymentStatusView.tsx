import { useEffect, useRef } from "react";
import type { PaymentResult } from "../types/checkout";
import { Button } from "./ui/Button";

interface PaymentStatusViewProps {
  result: PaymentResult;
  onReset: () => void;
}

export function PaymentStatusView({ result, onReset }: PaymentStatusViewProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isMock = result.mode === "mock";
  const title =
    isMock && result.status === "succeeded"
      ? "Simulação concluída (sem cobrança)"
      : {
          initiated: "Pagamento iniciado",
          succeeded: "Pedido confirmado!",
          cancelled: "Pagamento cancelado",
          failed: "Não foi possível concluir",
        }[result.status];

  useEffect(() => {
    titleRef.current?.focus();
  }, [result]);

  return (
    <section className={`status status-${result.status}`} aria-live="polite">
      <p className="eyebrow">{isMock ? "Simulação local" : "Pagamento"}</p>
      <h2 ref={titleRef} tabIndex={-1}>
        {title}
      </h2>
      {isMock && (
        <p className="simulation-note">
          Este resultado não representa uma aprovação real da gateway.
        </p>
      )}
      <p>{result.message}</p>
      {result.referenceId && <code>{result.referenceId}</code>}
      <Button onClick={onReset}>
        {result.status === "failed" ? "Tentar novamente" : "Voltar ao checkout"}
      </Button>
    </section>
  );
}
