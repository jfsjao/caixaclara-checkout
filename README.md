# CaixaClara — Checkout Front-end

Aplicação front-end responsiva de checkout para o **CaixaClara** (kit digital de controle financeiro para MEI e autônomos, em compra única), desenvolvida para o desafio técnico de **Desenvolvedor Front-end Júnior**.

O foco é a experiência completa no navegador: apresentação dos pacotes, resumo de pedido, formulário validado, feedbacks visuais de carregamento/erro/resultado e camada de pagamento desacoplada — sem back-end próprio.

---

## 1. Objetivo

Demonstrar domínio de interface responsiva, acessibilidade, validação de dados, organização de código, segurança no uso client-side e integração de checkout no navegador.

### Produto simulado (compra única, sem frete)

| Pacote                       |     Valor | Inclui                                                                                              |
| ---------------------------- | --------: | --------------------------------------------------------------------------------------------------- |
| **Essencial**                |  R$ 49,00 | Planilha automática de fluxo de caixa · Guia rápido em PDF · Licença vitalícia (1 pessoa)           |
| **Completo** _(Recomendado)_ |  R$ 99,00 | Tudo do Essencial · Projeção de impostos (DAS) · Metas e dashboard mensal · Atualizações por 1 ano  |
| **Equipe**                   | R$ 199,00 | Tudo do Completo · Até 5 licenças · Checklist de fechamento mensal · Suporte por e-mail prioritário |

---

## 2. Tecnologias e arquitetura

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (layout mobile-first)
- **React Hook Form + Zod** (validação declarativa com CPF, e-mail, telefone e mensagens em português)
- **Lucide React** (ícones)
- **Vitest + React Testing Library** (testes automatizados)

```text
src/
├── components/
│   ├── landing/             # Header, hero, recursos, pacotes e FAQ
│   ├── ui/                  # Botão e primitivas reutilizáveis
│   ├── DemoModeBanner.tsx   # Aviso explícito do modo demonstração
│   ├── ProductSelector.tsx  # Seleção acessível de pacotes (radio)
│   ├── OrderSummary.tsx     # Resumo e total em BRL (estado vazio + dados)
│   ├── CheckoutForm.tsx     # Formulário validado com máscaras
│   └── PaymentStatusView.tsx# Retorno visual (iniciado/sucesso/cancelado/falha)
├── data/products.ts         # Catálogo estático (preços em centavos)
├── hooks/useCheckout.ts     # Máquina de estados (useReducer)
├── schemas/checkout.ts      # Schema Zod único
├── services/payment/        # Juntos Se Faz, Pagsmile e mock desacoplados
├── types/checkout.ts        # Tipos de domínio e estados
└── utils/format.ts          # Formatação BRL, máscaras e validação de CPF
```

Diagramas (fronteira client-side × server-side e máquina de estados) e detalhes por arquivo estão em [docs/ARQUITETURA.md](./docs/ARQUITETURA.md).

---

## 3. Instalação e execução local

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente (somente chaves públicas)
cp .env.example .env.local

# 3. Rodar em desenvolvimento
npm run dev

# 4. Build de produção
npm run build
```

### Configuração do banco de dados

**Não aplicável.** Este desafio é exclusivamente front-end, sem servidor próprio nem banco de dados.

### Swagger UI / API

**Não aplicável.** Não existe API própria neste repositório. O pagamento é tratado exclusivamente por recursos client-side da gateway selecionada (e modo demonstração local para operações que exigem credencial server-side).

---

## 4. Variáveis de ambiente

Consulte [`.env.example`](./.env.example). Todas as variáveis expostas ao navegador usam o prefixo `VITE_` e são **públicas**.

**Nenhuma chave secreta** (`security_key`, `client_secret`, token privado ou credencial administrativa) deve ser inserida no código ou no arquivo `.env`.

| Variável                   | Descrição                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `VITE_PAYMENT_MODE`        | `mock` (demonstração local) ou `sandbox` (integração client-side em testes)                |
| `VITE_PAYMENT_PROVIDER`    | `juntossefaz` (padrão) ou `pagsmile`                                                       |
| `VITE_PAGSMILE_APP_ID`     | App ID público de Sandbox (quando aplicável)                                               |
| `VITE_PAGSMILE_PUBLIC_KEY` | Chave pública de Sandbox (quando aplicável)                                                |
| `VITE_PAGSMILE_ENV`        | Ambiente do SDK (`sandbox`)                                                                |
| `VITE_PAGSMILE_REGION`     | Código de região (`BRA`)                                                                   |
| `VITE_PAGSMILE_PREPAY_ID`  | Opcional: `prepay_id` gerado externamente no sandbox (evita expor `security_key` no front) |

O adapter Juntos Se Faz não recebe token em `VITE_*`: o Bearer token é privado e não pode ser
exposto no navegador.

---

## 5. Gateway escolhida e fluxo de pagamentos

- **Gateway principal:** Juntos Se Faz, em ambiente de staging simulado.
- **API documentada:** `POST https://www.juntosefaz.com.br/gateway/api/v1/payments`, com payload em reais, moeda BRL, referência, método, descrição e dados básicos do comprador.
- **Retorno documentado:** HTTP 201 com `id`, `status`, `environment: "staging"`, `simulated: true` e, no Pix, `pix_code` não pagável.
- **Bloqueios comprovados:** a autenticação usa `Authorization: Bearer` com token privado; o `OPTIONS` retornou HTTP/2 401 sem `Access-Control-Allow-Origin`, com `cross-origin-resource-policy: same-origin`. Por isso, a chamada direta do navegador não é segura nem permitida neste front-end sem back-end/proxy.
- **Cobranças:** Nenhuma cobrança realizada neste repositório; o padrão local é o modo demonstração.

### Limitação server-side e modo demonstração

Na **Juntos Se Faz**, o endpoint de pagamentos exige `Authorization: Bearer SEU_TOKEN`. O token é privado e o endpoint bloqueia origem cruzada: o `OPTIONS` retornou HTTP/2 401, sem `Access-Control-Allow-Origin`, e `cross-origin-resource-policy: same-origin`. Portanto, **essa operação não pode ser executada diretamente no navegador**.

Por isso, a arquitetura separa a integração atrás da interface `PaymentGateway` em `src/services/payment/`:

- **`VITE_PAYMENT_MODE=sandbox`**: seleciona o adapter Juntos Se Faz, mas retorna uma configuração bloqueada no navegador, sem tentar expor token ou criar proxy implícito. Pagsmile continua disponível como opção secundária com credenciais públicas e `prepay_id` externo.
- **`VITE_PAYMENT_MODE=mock`**: modo demonstração **claramente identificado na interface**, permitindo testar os estados `iniciado`, `sucesso`, `cancelado` e `falha` sem enviar cobrança nem simular uma aprovação real da gateway.
- No fluxo Pix mock, o app exibe `SIMULATED_PIX_NOT_PAYABLE_<id>` para deixar explícito que o código não é pagável.

---

## 6. Testes

```bash
npm run test
```

As 5 suítes atuais somam 32 testes:

- `src/__tests__/checkoutSchema.test.ts`: CPF, formatação de moeda e schema Zod.
- `src/__tests__/useCheckout.test.ts`: transições, erro do adapter, clique duplo, configuração e reset.
- `src/__tests__/CheckoutFlow.test.tsx`: estado vazio, validação, sucesso, falha com retry, cancelamento e pagamento iniciado.
- `src/__tests__/paymentIndex.test.ts`: seleção de provider e erros de configuração do Sandbox.
- `src/__tests__/juntossefaz.test.ts`: payload, respostas, erros HTTP e bloqueios do adapter Juntos Se Faz.

---

## 7. Uso de inteligência artificial

- **Ferramentas utilizadas:**
  - **Antigravity / Gemini:** planejamento da arquitetura, definição do roadmap, revisão de código e estruturação da documentação.
  - **Codex:** geração inicial do scaffold Vite/React/TypeScript, componentes, validação Zod, camada de pagamento em modo demonstração e primeiros testes unitários.
- **Como foi revisado, validado e testado:** Antigravity/Gemini ajudou a planejar e revisar a solução; Codex implementou e testou os módulos. A validação inclui revisão da fronteira de segurança client-side, Vitest/React Testing Library e build TypeScript/Vite.

---

## 8. Links

- **Aplicação hospedada:** `<preencher após deploy na Vercel/Netlify>`
- **API hospedada:** Não aplicável (aplicação 100% front-end).
