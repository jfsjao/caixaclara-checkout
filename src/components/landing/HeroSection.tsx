import { BookOpen } from "lucide-react";

export function HeroSection() {
  return (
    <section id="inicio" className="landing-hero anchor-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>Organize o caixa do MEI sem planilhas confusas.</h1>
          <p className="hero-description">
            O CaixaClara reúne ferramentas práticas para acompanhar entradas,
            saídas, impostos e metas em um só kit.
          </p>
          <div className="hero-actions">
            <a className="landing-cta" href="#pacotes">
              Ver pacotes
            </a>
            <a className="landing-link" href="#checkout">
              Ir para o checkout
            </a>
          </div>
        </div>
        <div
          className="ledger-preview"
          aria-label="Exemplo ilustrativo de livro-caixa"
        >
          <div className="ledger-heading">
            <div>
              <BookOpen aria-hidden="true" size={18} />
              <strong>Livro-caixa</strong>
            </div>
            <span>Junho de 2025</span>
          </div>
          <table className="ledger-table">
            <caption>Exemplo ilustrativo</caption>
            <thead>
              <tr>
                <th>Data</th>
                <th>Lançamento</th>
                <th>Tipo</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>02/06</td>
                <td>Projeto de identidade</td>
                <td>Entrada</td>
                <td>R$ 1.800,00</td>
              </tr>
              <tr>
                <td>05/06</td>
                <td>Internet e telefone</td>
                <td>Saída</td>
                <td>R$ 120,00</td>
              </tr>
              <tr>
                <td>09/06</td>
                <td>Material de trabalho</td>
                <td>Saída</td>
                <td>R$ 240,00</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th className="ledger-total-label" colSpan={3}>
                  Saldo do período
                </th>
                <th>R$ 1.440,00</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
