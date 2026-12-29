import { BookOpen, CheckSquare, LineChart, WalletCards } from "lucide-react";

const features = [
  {
    icon: WalletCards,
    title: "Fluxo de caixa automático",
    text: "Organize entradas e saídas com uma visão simples do seu mês.",
  },
  {
    icon: LineChart,
    title: "DAS, metas e projeções",
    text: "Planeje impostos e objetivos sem depender de planilhas confusas.",
  },
  {
    icon: CheckSquare,
    title: "Checklist e guia rápido",
    text: "Siga uma rotina de fechamento com apoio prático em PDF.",
  },
];

export function FeaturesSection({ mode }: { mode: "mock" | "sandbox" }) {
  return (
    <section id="recursos" className="landing-section anchor-section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">O que vem no kit</p>
          <h2>Menos improviso. Mais clareza para decidir.</h2>
          <p>
            Recursos diretos para cuidar da rotina financeira do seu negócio.
          </p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }) => (
            <article className="feature-card" key={title}>
              <span className="feature-icon">
                <Icon aria-hidden="true" size={22} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="how-it-works">
          <div className="how-heading">
            <BookOpen aria-hidden="true" size={22} />
            <h3>Como funciona</h3>
          </div>
          <ol>
            <li>
              <strong>1</strong>
              <span>Escolha o pacote</span>
            </li>
            <li>
              <strong>2</strong>
              <span>Preencha seus dados</span>
            </li>
            <li>
              <strong>3</strong>
              <span>
                Receba o kit{" "}
                {mode === "mock" && <small>(simulação local)</small>}
              </span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
