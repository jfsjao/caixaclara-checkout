import type { Product } from "../types/checkout";
import { formatCurrencyBRL } from "../utils/format";

interface OrderSummaryProps {
  product?: Product;
}

export function OrderSummary({ product }: OrderSummaryProps) {
  if (!product) {
    return (
      <aside className="summary" aria-label="Resumo do pedido">
        <h2>Resumo do pedido</h2>
        <p>Selecione um pacote para ver o que está incluído.</p>
      </aside>
    );
  }

  return (
    <aside className="summary" aria-label="Resumo do pedido">
      <h2>Resumo do pedido</h2>
      <h3>{product.name}</h3>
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
