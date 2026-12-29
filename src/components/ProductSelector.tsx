import type { Product } from "../types/checkout";
import { formatCurrencyBRL } from "../utils/format";

interface ProductSelectorProps {
  products: Product[];
  selectedId?: string;
  onSelect: (product: Product) => void;
}

export function ProductSelector({
  products,
  selectedId,
  onSelect,
}: ProductSelectorProps) {
  return (
    <fieldset className="product-list">
      <legend>Escolha seu pacote</legend>
      {products.map((product) => (
        <label
          key={product.id}
          className={`product-card ${selectedId === product.id ? "selected" : ""}`}
        >
          <input
            type="radio"
            name="product"
            checked={selectedId === product.id}
            onChange={() => onSelect(product)}
          />
          <span>
            <strong>{product.name}</strong>
            {product.badge && <em>{product.badge}</em>}
            <small>{product.description}</small>
            <small>{product.features.join("  /  ")}</small>
          </span>
          <b>{formatCurrencyBRL(product.priceCents)}</b>
        </label>
      ))}
    </fieldset>
  );
}
