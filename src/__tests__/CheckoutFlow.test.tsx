import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../App";

const validBuyer = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Nome completo"), "João Silva");
  await user.type(screen.getByLabelText("E-mail"), "joao@example.com");
  await user.type(screen.getByLabelText("CPF"), "52998224725");
  await user.type(screen.getByLabelText("Telefone"), "16999999999");
};

async function choosePackage(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getAllByRole("radio")[0]);
}

describe("fluxo do checkout CaixaClara", () => {
  it("começa sem pacote selecionado", () => {
    render(<App />);

    expect(
      screen.getByText("Selecione um pacote acima para liberar o pagamento."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Selecione um pacote para ver o que está incluído."),
    ).toBeInTheDocument();
  });

  it("seleciona o pacote Completo pela vitrine", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Escolher Completo" }));

    const summary = screen.getByRole("complementary", {
      name: "Resumo do pedido",
    });
    expect(
      within(summary).getByRole("heading", { name: "Completo", level: 3 }),
    ).toBeInTheDocument();
    expect(
      within(summary).getByText("Projeção de impostos (DAS)"),
    ).toBeInTheDocument();
  });

  it("exibe a resposta ao abrir uma pergunta do FAQ", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByText("É assinatura ou compra única?"));

    expect(
      screen.getByText(/É uma compra única\. Você não precisa contratar/),
    ).toBeVisible();
  });

  it("mostra erros de validação na tela", async () => {
    const user = userEvent.setup();
    render(<App />);
    await choosePackage(user);
    await user.click(screen.getByRole("button", { name: /Pagar/ }));

    expect(
      await screen.findByText("Informe seu nome completo"),
    ).toBeInTheDocument();
    expect(document.getElementById("fullName")).toHaveAttribute(
      "aria-describedby",
      "fullName-error",
    );
  });

  it("conclui o fluxo mock com aviso de simulação sem cobrança", async () => {
    const user = userEvent.setup();
    render(<App />);
    await choosePackage(user);
    await validBuyer(user);
    await user.click(screen.getByRole("button", { name: /Pagar/ }));

    expect(
      await screen.findByText("Simulação concluída (sem cobrança)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/não representa uma aprovação real/),
    ).toBeInTheDocument();
    expect(screen.getByText(/sem cobrança real/)).toBeInTheDocument();
  });

  it("permite tentar novamente após falha mantendo o pacote", async () => {
    const user = userEvent.setup();
    render(<App />);
    await choosePackage(user);
    await validBuyer(user);
    await user.selectOptions(
      screen.getByLabelText("Retorno da demonstração"),
      "failed",
    );
    await user.click(screen.getByRole("button", { name: /Pagar/ }));

    expect(
      await screen.findByText("Não foi possível concluir"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    const summary = screen.getByRole("complementary", {
      name: "Resumo do pedido",
    });
    expect(
      within(summary).getByRole("heading", { name: "Essencial" }),
    ).toBeInTheDocument();
    expect(
      within(summary).getByText("Planilha automática de fluxo de caixa"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nome completo")).toHaveValue("João Silva");
    expect(screen.getByLabelText("E-mail")).toHaveValue("joao@example.com");
  });

  it.each([
    ["cancelled", "Pagamento cancelado"],
    ["initiated", "Pagamento iniciado"],
  ])("exibe o resultado %s", async (outcome, title) => {
    const user = userEvent.setup();
    render(<App />);
    await choosePackage(user);
    await validBuyer(user);
    await user.selectOptions(
      screen.getByLabelText("Retorno da demonstração"),
      outcome,
    );
    await user.click(screen.getByRole("button", { name: /Pagar/ }));

    await waitFor(() => expect(screen.getByText(title)).toBeInTheDocument());

    if (outcome === "initiated") {
      expect(
        screen.getByText(/SIMULATED_PIX_NOT_PAYABLE_/),
      ).toBeInTheDocument();
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: vi.fn().mockRejectedValue(new Error("blocked")) },
      });
      await user.click(screen.getByRole("button", { name: "Copiar código" }));
      expect(screen.getByText(/Não foi possível copiar/)).toBeInTheDocument();
    }
  });

  it("preserva os dados ao voltar depois de cancelado", async () => {
    const user = userEvent.setup();
    render(<App />);
    await choosePackage(user);
    await validBuyer(user);
    await user.selectOptions(
      screen.getByLabelText("Retorno da demonstração"),
      "cancelled",
    );
    await user.click(screen.getByRole("button", { name: /Pagar/ }));
    await screen.findByText("Pagamento cancelado");
    await user.click(
      screen.getByRole("button", { name: "Voltar ao checkout" }),
    );

    expect(screen.getByLabelText("Nome completo")).toHaveValue("João Silva");
    expect(screen.getByLabelText("Telefone")).toHaveValue("(16) 99999-9999");
  });
});
