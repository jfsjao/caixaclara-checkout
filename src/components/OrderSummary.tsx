import type { Product } from "../types/checkout";
import { formatCurrencyBRL } from "../utils/format";

interface OrderSummaryProps {
  product?: Product;
}

export function OrderSummary({ product }: OrderSummaryProps) {
  if (!product) {
    return (
      <aside className="summary" aria-label="Resumo do pedido">
        <p className="eyebrow">Resumo do pedido</p>
        <p>Selecione um pacote para ver o que está incluído.</p>
      </aside>
    );
  }

  return (
    <aside className="summary" aria-label="Resumo do pedido">
      <p className="eyebrow">Resumo do pedido</p>
      <h2>{product.name}</h2>
      <p>{product.description}</p>
      <ul className="summary-features">
        {product.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCurrencyBRL(product.priceCents)}</strong>
      </div>
    </aside>
  );
}
