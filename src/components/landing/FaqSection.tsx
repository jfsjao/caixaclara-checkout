const questions = [
  {
    question: "É assinatura ou compra única?",
    answer:
      "É uma compra única. Você não precisa contratar uma assinatura mensal.",
  },
  {
    question: "Como recebo os arquivos?",
    answer:
      "Após a confirmação do pagamento, o kit é disponibilizado para acesso conforme o fluxo de entrega definido pelo CaixaClara.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "O checkout apresenta Pix e cartão como opções. A disponibilidade final depende da gateway configurada no ambiente.",
  },
  {
    question: "Por que aparece o aviso de modo demonstração?",
    answer:
      "A Juntos Se Faz exige um token Bearer privado e não oferece SDK client-side. Além disso, o endpoint foi verificado via OPTIONS e bloqueia CORS com same-origin. Como este projeto não possui back-end ou proxy, o modo demonstração permite testar a experiência sem expor segredos ou realizar cobranças.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="landing-section faq-section anchor-section">
      <div className="container faq-container">
        <div className="section-heading">
          <p className="eyebrow">Dúvidas frequentes</p>
          <h2>Antes de começar</h2>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
