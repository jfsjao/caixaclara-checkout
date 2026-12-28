import { useState } from "react";
import { products } from "./data/products";
import type { Product } from "./types/checkout";
import { createPaymentGateway } from "./services/payment";
import { useCheckout } from "./hooks/useCheckout";
import { DemoModeBanner } from "./components/DemoModeBanner";
import { ProductSelector } from "./components/ProductSelector";
import { OrderSummary } from "./components/OrderSummary";
import { CheckoutForm } from "./components/CheckoutForm";
import { PaymentStatusView } from "./components/PaymentStatusView";

const gateway = createPaymentGateway();

export default function App() {
  const [product, setProduct] = useState<Product>();
  const checkout = useCheckout(gateway);
  const hasResult = ["initiated", "succeeded", "cancelled", "failed"].includes(
    checkout.state.status,
  );

  return (
    <>
      {gateway.mode === "mock" && <DemoModeBanner />}
      <header className="site-header">
        <div className="container header-inner">
          <span className="brand-mark">CaixaClara</span>
          <span className="secure-label">Checkout seguro</span>
        </div>
      </header>
      <main className="container page">
        <div className="intro">
          <p className="eyebrow">Organize seu negócio com clareza</p>
          <h1>Escolha o pacote ideal para suas finanças.</h1>
          <p>
            Tenha ferramentas práticas para acompanhar seu caixa, suas metas e
            seus impostos.
          </p>
        </div>
        {hasResult && checkout.state.result ? (
          <PaymentStatusView
            result={checkout.state.result}
            onReset={checkout.reset}
          />
        ) : (
          <div className="checkout-grid">
            <section>
              <ProductSelector
                products={products}
                selectedId={product?.id}
                onSelect={setProduct}
              />
              {product ? (
                <CheckoutForm
                  product={product}
                  busy={checkout.isBusy}
                  mode={gateway.mode}
                  onSubmit={(buyer) =>
                    checkout.submitPayment({
                      product,
                      buyer,
                      totalCents: product.priceCents,
                    })
                  }
                />
              ) : (
                <p className="empty-note">
                  Selecione um pacote acima para liberar o pagamento.
                </p>
              )}
            </section>
            <OrderSummary product={product} />
          </div>
        )}
      </main>
      <footer className="footer">
        CaixaClara · Compra única, sem frete
        {gateway.mode === "mock" && " · Modo demonstração, sem cobrança real"}
      </footer>
    </>
  );
}
