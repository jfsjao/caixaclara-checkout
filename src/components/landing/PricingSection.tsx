import { Check, ArrowRight } from "lucide-react";
import type { Product } from "../../types/checkout";
import { formatCurrencyBRL } from "../../utils/format";

interface PricingSectionProps {
  products: Product[];
  onChoose: (product: Product) => void;
}

export function PricingSection({ products, onChoose }: PricingSectionProps) {
  return (
    <section
      id="pacotes"
      className="landing-section pricing-section anchor-section"
    >
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Pacotes CaixaClara</p>
          <h2>Escolha o nível de clareza que combina com você.</h2>
          <p>Compra única, sem frete e sem assinatura mensal.</p>
        </div>
        <div className="pricing-grid">
          {products.map((product) => (
            <article
              className={`pricing-card ${product.badge ? "pricing-card-featured" : ""}`}
              key={product.id}
            >
              {product.badge && (
                <span className="pricing-badge">{product.badge}</span>
              )}
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <strong className="pricing-price">
                {formatCurrencyBRL(product.priceCents)}
              </strong>
              <ul>
                {product.features.map((feature) => (
                  <li key={feature}>
                    <Check aria-hidden="true" size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              <button
                className="button pricing-button"
                type="button"
                onClick={() => onChoose(product)}
              >
                Escolher {product.name}{" "}
                <ArrowRight aria-hidden="true" size={17} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
