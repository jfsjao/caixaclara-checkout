import { ArrowRight, BarChart3 } from "lucide-react";

export function HeroSection() {
  return (
    <section id="inicio" className="landing-hero anchor-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Clareza para o seu negócio</p>
          <h1>Organize o caixa do MEI sem planilhas confusas.</h1>
          <p className="hero-description">
            O CaixaClara reúne ferramentas práticas para acompanhar entradas,
            saídas, impostos e metas em um só kit.
          </p>
          <div className="hero-actions">
            <a className="landing-cta" href="#pacotes">
              Ver pacotes <ArrowRight aria-hidden="true" size={18} />
            </a>
            <a className="landing-link" href="#checkout">
              Ir para o checkout
            </a>
          </div>
        </div>
        <div
          className="dashboard-preview"
          aria-label="Exemplo ilustrativo do painel financeiro"
        >
          <div className="dashboard-topline">
            <span>
              <BarChart3 aria-hidden="true" size={18} /> CaixaClara
            </span>
            <small>Este mês</small>
          </div>
          <div className="dashboard-balance">
            <small>Saldo disponível</small>
            <strong>R$ 4.280,00</strong>
          </div>
          <div className="dashboard-metrics">
            <div>
              <small>Entradas</small>
              <strong>R$ 6.840,00</strong>
            </div>
            <div>
              <small>Saídas</small>
              <strong>R$ 2.560,00</strong>
            </div>
          </div>
          <div className="dashboard-goal">
            <div>
              <span>Meta mensal</span>
              <strong>72%</strong>
            </div>
            <span className="goal-track">
              <span />
            </span>
          </div>
          <small className="dashboard-caption">
            Exemplo ilustrativo do painel
          </small>
        </div>
      </div>
    </section>
  );
}
