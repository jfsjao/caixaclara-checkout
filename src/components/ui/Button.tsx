import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export function Button({ isLoading, children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={isLoading || props.disabled}
      aria-busy={isLoading || undefined}
      className={`button ${props.className || ""}`}
    >
      {isLoading ? "Processando…" : children}
    </button>
  );
}
