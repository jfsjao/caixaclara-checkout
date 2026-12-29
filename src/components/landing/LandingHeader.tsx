import { ShoppingCart } from "lucide-react";

export function LandingHeader() {
  return (
    <header className="landing-header">
      <div className="container landing-header-inner">
        <a
          className="landing-brand"
          href="#inicio"
          aria-label="CaixaClara — início"
          translate="no"
        >
          CaixaClara
        </a>
        <nav className="landing-nav" aria-label="Navegação principal">
          <a href="#recursos">Recursos</a>
          <a href="#pacotes">Pacotes</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="landing-cta landing-cta-small" href="#checkout">
          <ShoppingCart aria-hidden="true" size={16} />
          Comprar
        </a>
      </div>
    </header>
  );
}
