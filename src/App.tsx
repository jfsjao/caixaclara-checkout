import { useState } from "react";
import { products } from "./data/products";
import type { CheckoutSchemaInput } from "./schemas/checkout";
import type { Product } from "./types/checkout";
import { createPaymentGateway } from "./services/payment";
import { useCheckout } from "./hooks/useCheckout";
import { DemoModeBanner } from "./components/DemoModeBanner";
import { ProductSelector } from "./components/ProductSelector";
import { OrderSummary } from "./components/OrderSummary";
import { CheckoutForm } from "./components/CheckoutForm";
import { PaymentStatusView } from "./components/PaymentStatusView";
import { LandingHeader } from "./components/landing/LandingHeader";
import { HeroSection } from "./components/landing/HeroSection";
import { FeaturesSection } from "./components/landing/FeaturesSection";
import { PricingSection } from "./components/landing/PricingSection";
import { FaqSection } from "./components/landing/FaqSection";

const gateway = createPaymentGateway();

export default function App() {
  const [product, setProduct] = useState<Product>();
  const [buyerDraft, setBuyerDraft] = useState<CheckoutSchemaInput>();
  const checkout = useCheckout(gateway);
  const hasResult = ["initiated", "succeeded", "cancelled", "failed"].includes(
    checkout.state.status,
  );

  function chooseProduct(nextProduct: Product) {
    setProduct(nextProduct);
    setBuyerDraft(undefined);
    checkout.reset();
    const checkoutSection = document.getElementById("checkout");
    if (typeof checkoutSection?.scrollIntoView === "function") {
      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      checkoutSection.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function submitCheckout(buyer: CheckoutSchemaInput) {
    if (!product) return;

    setBuyerDraft(buyer);
    checkout.submitPayment({
      product,
      buyer,
      totalCents: product.priceCents,
    });
  }

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      {gateway.mode === "mock" && <DemoModeBanner />}
      <LandingHeader />
      <main id="conteudo">
        <HeroSection />
        <FeaturesSection mode={gateway.mode} />
        <PricingSection products={products} onChoose={chooseProduct} />
        <section id="checkout" className="checkout-section anchor-section">
          <div className="container">
            <div className="section-heading checkout-heading">
              <h2>Seu próximo passo começa aqui.</h2>
              <p>Escolha um pacote ou revise os dados antes de concluir.</p>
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
                      initialValues={buyerDraft}
                      onDraftChange={setBuyerDraft}
                      onSubmit={submitCheckout}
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
          </div>
        </section>
        <FaqSection />
      </main>
      <footer className="footer landing-footer">
        <div className="container footer-inner">
          <span>CaixaClara — compra única, sem frete</span>
          <nav aria-label="Links rápidos do rodapé">
            <a href="#recursos">Recursos</a>
            <a href="#pacotes">Pacotes</a>
            <a href="#faq">FAQ</a>
          </nav>
          {gateway.mode === "mock" && (
            <small>Modo demonstração, sem cobrança real</small>
          )}
        </div>
      </footer>
    </>
  );
}
