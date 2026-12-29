import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleX, Clock3, TriangleAlert } from "lucide-react";
import type { PaymentResult } from "../types/checkout";
import { Button } from "./ui/Button";

interface PaymentStatusViewProps {
  result: PaymentResult;
  onReset: () => void;
}

export function PaymentStatusView({ result, onReset }: PaymentStatusViewProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const isMock = result.mode === "mock";
  const StatusIcon =
    result.status === "succeeded"
      ? CheckCircle2
      : result.status === "initiated"
        ? Clock3
        : result.status === "cancelled"
          ? CircleX
          : TriangleAlert;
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
    setCopied(false);
    setCopyError(false);
  }, [result]);

  async function copyPixCode() {
    if (!result.pixCode) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(result.pixCode);
      } else {
        const textarea = document.createElement("textarea");
        try {
          textarea.value = result.pixCode;
          textarea.setAttribute("readonly", "");
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          document.body.appendChild(textarea);
          textarea.select();
          if (!document.execCommand?.("copy")) {
            throw new Error("Clipboard indisponível");
          }
        } finally {
          textarea.remove();
        }
      }
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <section className={`status status-${result.status}`} aria-live="polite">
      <StatusIcon className="status-icon" aria-hidden="true" size={42} />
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
      {result.pixCode && (
        <div className="pix-code-box">
          <strong>Código Pix simulado (não pagável)</strong>
          <code>{result.pixCode}</code>
          <Button type="button" onClick={copyPixCode}>
            {copied ? "Copiado!" : "Copiar código"}
          </Button>
          {copyError && (
            <small className="copy-feedback" aria-live="polite">
              Não foi possível copiar. Selecione o código e copie manualmente.
            </small>
          )}
        </div>
      )}
      <Button onClick={onReset}>
        {result.status === "failed" ? "Tentar novamente" : "Voltar ao checkout"}
      </Button>
    </section>
  );
}
