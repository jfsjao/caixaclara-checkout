# Super Roadmap — Desafio Técnico Front-end Júnior (Checkout)

> **Janela real de execução:** hoje (**seg, 28/12/2026**, a partir das 17h) e amanhã (**ter, 29/12/2026**, dia inteiro).
> **Corte real:** terça **29/12 às 21h** (você viaja na **quarta 30/12 cedo**).
> **Prazo oficial:** quinta **31/12/2026 às 23h59** (horário de Brasília).

A regra de ouro deste roadmap é: **entregar terça à noite redondo, deployado, testado e com o e-mail enviado (ou agendado)** — sem depender da viagem.

---

## Como os pontos são avaliados (para priorizar certo)

| Critério | Peso | Onde garantimos essa nota |
|---|---:|---|
| Integração da gateway e fluxo de pagamento no front-end | **30%** | `src/services/payment/` (adapter real sandbox + mock transparente) |
| Interface, responsividade e UX | **25%** | Tailwind mobile-first, 4 estados de tela, acessibilidade |
| Organização e qualidade do código | **15%** | Separação clara em `schemas/`, `hooks/`, `services/`, `components/` |
| Validação, tratamento de erros e estados | **15%** | Zod + React Hook Form + máquina de estados (`useReducer`) |
| Segurança no uso client-side | **5%** | Só `VITE_*` públicas, zero segredos, sem log/persistência sensível |
| Git e histórico de commits | **5%** | Commits pequenos em Conventional Commits |
| README e facilidade de execução | **5%** | Instruções exatas, `N/A` nos itens de back-end, seção de IA |

---

## Cronograma em ordem de execução

### Fase 0 — Hoje (28/12), 17h00–18h00 · Decisão e setup *(crítico)*

**Não pule o item 0.1.** Ele define o adapter da Fase 2.

- [ ] **0.1** Abrir o link da **Juntos Se Faz** recebido no e-mail do desafio e responder 3 perguntas:
  1. Ela oferece fluxo 100% client-side (SDK JS / link / chave pública sem `client_secret`)?
  2. O ambiente de testes é gratuito e imediato (sem aprovação comercial)?
  3. Quais dados do comprador são obrigatórios e quais retornos existem (sucesso, pendente, cancelado, falha)?
- [ ] **0.2** Bater o martelo na gateway:
  - Se **Juntos Se Faz** permitir client-side puro sem segredo → use-a no adapter principal.
  - Se exigir segredo server-side (assim como a **Pagsmile** exige `security_key` em `POST /trade/create` para gerar `prepay_id`) → escolha a que tiver melhor documentação/sandbox e implemente **Adapter real (com apenas chave pública + parâmetro opcional de teste) + Mock claramente rotulado**.
- [ ] **0.3** Mover este repositório para `~/Documentos/Repositorios/checkout-frontend-challenge` (se quiser) e criar o repositório no GitHub (público ou privado — se privado, peça o usuário da equipe avaliadora ao enviar).
- [ ] **0.4** Inicializar o Vite na raiz do projeto (preservando `README.md`, `ROADMAP.md`, `docs/`, `.gitignore` e `.env.example`):
  ```bash
  npm create vite@latest . -- --template react-ts
  # se o Vite reclamar de pasta não vazia, gere numa pasta temp e mova src/, index.html, package.json, tsconfig*.json, vite.config.ts
  npm install
  npm install react-hook-form zod @hookform/resolvers lucide-react
  npm install -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
  ```
- [ ] **0.5** Configurar `vitest` no `vite.config.ts`, criar `src/test/setup.ts`, configurar Tailwind em `src/index.css` e conferir `npm run dev` + `npm run test` rodando limpos.
- [ ] **Commit 1:** `chore: scaffold react vite typescript project with tailwind and vitest`

> **Checkpoint 18h00:** app vazio sobe no navegador, gateway escolhida e documentada em 2 linhas no `README.md`.

---

### Fase 1 — Hoje (28/12), 18h30–20h30 · Contratos, dados, máscaras e validação

Ordem exata de criação (sem dependência circular):

- [ ] **1.1** `src/types/checkout.ts` — tipos de produto, método de pagamento, dados do comprador, resultado e estados discriminados do checkout.
- [ ] **1.2** `src/data/products.ts` — 2 ou 3 planos/produtos digitais simples em reais (valor em **centavos** `priceCents: number` para evitar erro de ponto flutuante!).
- [ ] **1.3** `src/utils/format.ts` — `formatCurrencyBRL(cents)`, máscaras de CPF, telefone e CEP, `onlyDigits()`, validação de CPF (dígitos verificadores).
- [ ] **1.4** `src/schemas/checkout.ts` — schema Zod do comprador (nome, e-mail, CPF válido, telefone, CEP se aplicável, aceite/método).
- [ ] **1.5** `src/__tests__/checkoutSchema.test.ts` — cobrir casos felizes e bordas (CPF inválido, dígitos repetidos `111.111.111-11`, e-mail malformado, nome curto, telefone incompleto) e `formatCurrencyBRL`.
- [ ] **Commit 2:** `feat: add product catalog, formatting helpers and zod checkout schema`
- [ ] **Commit 3:** `test: cover cpf validation, formatters and checkout schema`

> **Checkpoint 20h30:** `npm run test` passa com 100% da lógica de dados/validação coberta.

---

### Fase 2 — Hoje (28/12), 20h30–22h30 · Máquina de estados e camada de pagamento

- [ ] **2.1** `src/services/payment/types.ts` — contrato `PaymentGateway` (`mode`, `providerName`, `isAvailable`, `init?`, `pay`).
- [ ] **2.2** `src/services/payment/mock.ts` — simulador local transparente (permite escolher o desfecho: `succeeded`, `initiated`, `cancelled`, `failed` + delay simulado para exercitar o estado de carregamento). **Nunca** fingir aprovação real de gateway.
- [ ] **2.3** `src/services/payment/gateway.ts` *(renomeie para `pagsmile.ts` ou `juntossefaz.ts`)* — integração real usando **somente** variáveis públicas `VITE_*`:
  - Pagsmile: carregamento dinâmico do script do SDK com timeout + tratamento de erro (`onerror`/adblock) + `Pagsmile.setPublishableKey({ app_id, public_key, env: 'sandbox', region_code, prepay_id })`. Se `VITE_PAGSMILE_PREPAY_ID` não estiver definido, retornar erro claro explicando que `/trade/create` exige back-end (sem expor `security_key`).
  - Juntos Se Faz: adaptar conforme o link oficial do e-mail.
- [ ] **2.4** `src/services/payment/env.ts` — leitura e validação das variáveis `VITE_*` em um só lugar (nunca ler `import.meta.env` espalhado em componentes).
- [ ] **2.5** `src/services/payment/index.ts` — factory `createPaymentGateway()` que escolhe `sandbox` ou `mock` via `env.paymentMode`.
- [ ] **2.6** `src/hooks/useCheckout.ts` — `useReducer` com transições explícitas (`idle` → `loading_sdk` → `processing` → `initiated` | `succeeded` | `cancelled` | `failed`) e prevenção de clique duplo.
- [ ] **2.7** `src/__tests__/useCheckout.test.ts` — testar todas as transições válidas, bloqueio de disparo duplo em `processing`, reset/retry e retorno de erro do adapter.
- [ ] **Commit 4:** `feat: add payment gateway abstraction with labeled demo adapter`
- [ ] **Commit 5:** `feat: implement client-side sandbox gateway adapter`
- [ ] **Commit 6:** `feat: add checkout state machine hook`
- [ ] **Commit 7:** `test: cover checkout state transitions and double-submit guard`

> **Checkpoint 22h30 (fim do Dia 1):** todo o "cérebro" da aplicação está pronto e testado. Amanhã é UI, polimento, deploy e documentação. **Descanse bem.**

---

### Fase 3 — Terça (29/12), 08h30–12h00 · Interface responsiva e acessibilidade

Construa de baixo para cima, pensando primeiro em **mobile (`375px`)** e depois desktop (`md:`/`lg:`):

- [ ] **3.1** `src/components/ui/` — `Button.tsx` (estado `loading`, disabled), `Input.tsx` (`label`, `aria-invalid`, `aria-describedby`, erro claro), `Alert.tsx` (info/warning/error/success), `Badge.tsx`.
- [ ] **3.2** `src/components/DemoModeBanner.tsx` — faixa fixa no topo quando `gateway.mode === 'mock'` deixando inequívoco que é simulação local sem cobrança real (e explicando o motivo em 1 frase).
- [ ] **3.3** `src/components/ProductSelector.tsx` — cards clicáveis dos planos (usando `role="radiogroup"` ou `<input type="radio">` estilizado para navegação por teclado!), com opção de limpar/estado **vazio** ("Selecione um plano para continuar").
- [ ] **3.4** `src/components/OrderSummary.tsx` — resumo sticky no desktop, colapsado/acima ou abaixo no mobile, mostrando item, quantidade, subtotal e total via `formatCurrencyBRL`.
- [ ] **3.5** `src/components/CheckoutForm.tsx` — integrado ao `react-hook-form` + `zodResolver`:
  - máscaras aplicadas em `onChange` (CPF, telefone, CEP);
  - seleção de método de pagamento;
  - no modo `mock`, seletor explícito "Simular retorno da gateway" (`Sucesso`, `Iniciado/Pendente`, `Cancelado`, `Falha`) com aviso visual;
  - foco automático no primeiro campo com erro;
  - botão `Pagar R$ X,XX` com spinner e bloqueio durante envio.
- [ ] **3.6** `src/components/PaymentStatusView.tsx` — tela dedicada para os desfechos:
  - `loading_sdk` / `processing`: feedback visual + `aria-live="polite"`;
  - `initiated`: aguardando pagamento (ex.: instruções Pix mock/sandbox, ID de referência, botão "Verificar / Voltar");
  - `succeeded`: confirmação visual (com badge claro se foi `mock`), resumo da transação, botão "Fazer novo teste";
  - `cancelled`: mensagem neutra + "Voltar ao checkout" preservando plano escolhido;
  - `failed`: causa amigável + código técnico discreto + botão **"Tentar novamente"**.
- [ ] **3.7** `src/App.tsx` — layout 2 colunas no desktop (seleção + formulário | resumo), 1 coluna no mobile, cabeçalho limpo, rodapé discreto indicando ambiente (`Sandbox` / `Modo demonstração`).
- [ ] **Commit 8:** `feat: add accessible ui primitives and demo mode banner`
- [ ] **Commit 9:** `feat: build product selector and order summary components`
- [ ] **Commit 10:** `feat: build checkout form and payment status views`

> **Checkpoint 12h00:** fluxo inteiro funcionando visualmente no navegador.

---

### Fase 4 — Terça (29/12), 13h30–16h00 · Testes de fluxo e revisão mobile

- [ ] **4.1** `src/__tests__/CheckoutFlow.test.tsx` — testes de integração com RTL cobrindo:
  1. estado vazio / botão bloqueado sem plano;
  2. submissão com campos inválidos exibe mensagens de erro claras;
  3. fluxo completo no mock → `processing` → `succeeded` (exibe aviso de simulação);
  4. fluxo completo → `failed` → clicar em "Tentar novamente" volta para o checkout;
  5. fluxo completo → `cancelled` e `initiated`.
- [ ] **4.2** Se usar **Pagsmile** (ou Juntos Se Faz) em sandbox com credenciais reais: fazer 1 teste real no ambiente de testes e registrar print/evidência (sem vazar chave!).
- [ ] **4.3** Teste manual no DevTools em `375px` (iPhone SE), `768px` (tablet) e `1440px` (desktop):
  - sem scroll horizontal;
  - botões fáceis de tocar (`>= 44px` de altura);
  - navegação completa só com `Tab` + `Enter` + `Esc`.
- [ ] **4.4** Rodar `npm run build` e `npm run test` sem erros nem warnings de TypeScript (`npx tsc --noEmit`).
- [ ] **Commit 11:** `test: add checkout flow integration tests`
- [ ] **Commit 12:** `fix: polish mobile layout and keyboard accessibility` *(só se houver ajustes reais)*

> **Checkpoint 16h00:** tudo verde localmente (`tsc`, `test`, `build`).

---

### Fase 5 — Terça (29/12), 16h30–18h30 · Deploy e auditoria de segurança

- [ ] **5.1** Subir todos os commits para o GitHub (`git push`).
- [ ] **5.2** Fazer deploy na **Vercel** (ou Netlify):
  - configurar apenas variáveis públicas `VITE_*` (default seguro para avaliador testar direto: `VITE_PAYMENT_MODE=mock`, salvo se a gateway for 100% client-side pública e gratuita);
  - abrir a URL publicada em aba anônima **e no celular físico** para testar do zero.
- [ ] **5.3** Auditoria rápida de segurança antes de fechar:
  ```bash
  # Conferir se nenhum .env ou chave vazou no repo ou no histórico
  git status
  git log --all --full-history -- .env .env.local
  git grep -n -iE "security_key|client_secret|private_key|Bearer |sk_|secret="
  ```
  - Conferir que não há `console.log` com CPF, cartão, e-mail ou payload sensível.
  - Conferir que não há dados de pagamento em `localStorage`/`sessionStorage`.
- [ ] **Commit 13:** `chore: configure spa deploy settings` *(ex.: `vercel.json` se precisar)*

> **Checkpoint 18h30:** link público no ar e verificado no celular.

---

### Fase 6 — Terça (29/12), 19h00–21h00 · README, defesa e entrega

- [ ] **6.1** Finalizar `README.md`:
  - preencher nome real do projeto, gateway escolhida e explicação exata do fluxo;
  - incluir **link da aplicação publicada**;
  - manter explícito o `N/A` para banco de dados, Swagger UI e API hospedada;
  - preencher com honestidade a seção **Uso de Inteligência Artificial** (ferramentas, o que foi gerado com apoio e como você revisou/testou);
  - informar se houve qualquer cobrança da gateway no sandbox (ex.: "Nenhuma cobrança realizada").
- [ ] **6.2** *(Opcional, 15 min)* Gravar vídeo rápido (1–2 min) mostrando mobile + desktop + erro + sucesso no Loom/tela e colocar no e-mail.
- [ ] **6.3** Ler `docs/DEFESA-ENTREVISTA.md` e revisar os 4 arquivos principais (`schemas/checkout.ts`, `hooks/useCheckout.ts`, `services/payment/index.ts`, `services/payment/gateway.ts`) para explicar tudo sem travar.
- [ ] **6.4** Enviar o e-mail de entrega (ou deixar tudo pronto/enviado terça à noite — não espere a viagem!).
- [ ] **Commit 14:** `docs: complete readme with architecture, security notes and ai usage`

---

## Plano B — Se o tempo apertar

**Pode cortar (sem matar a nota):**
- Vídeo de demonstração (opcional).
- Animações elaboradas / dark mode / múltiplas páginas.
- Carrinho com vários itens diferentes (trocar por seleção de 1 plano + quantidade).
- Máscara de CEP se a gateway escolhida não exigir endereço.

**NÃO pode cortar:**
- Adapter isolado em `services/payment/` + explicação honesta de qualquer etapa server-side.
- Os 4 estados de tela + estados de pagamento (`iniciado`, `sucesso`, `cancelado`, `falha`) + retry.
- Validação Zod com mensagens claras + responsividade mobile.
- Zero segredos no navegador/Git + `.env.example`.
- Commits incrementais em Conventional Commits.
- README completo com seção de uso de IA.

---

## Checklist final antes de dormir (terça 29/12)

- [ ] `npm run build` passa limpo
- [ ] `npm run test` passa limpo
- [ ] URL de produção abre em aba anônima e funciona no celular
- [ ] Repositório no GitHub acessível (ou usuário do avaliador convidado se privado)
- [ ] Nenhum segredo no código nem no histórico Git
- [ ] `README.md` com todos os tópicos da seção 10 (incluindo `N/A` de back-end e uso de IA)
- [ ] E-mail enviado com o modelo abaixo

---

## Template do e-mail de entrega

```text
Assunto: Entrega do desafio Front-end Júnior — João Felipe Silva

Nome completo: João Felipe Silva
Link do repositório GitHub: https://github.com/jfsjao/<nome-do-repo>
Gateway e recurso client-side utilizado: <Pagsmile SDK JS / Juntos Se Faz — detalhar exato>
Link da aplicação (opcional): https://<seu-app>.vercel.app
Link de demonstração (opcional): <link do vídeo ou remover linha>
Observações (opcional): <ex.: Não houve cobrança no ambiente sandbox. Como a geração do prepay_id na Pagsmile exige chave secreta server-side, o projeto documenta essa limitação no README e disponibiliza um modo demonstração claramente identificado para testar todos os estados do checkout sem expor credenciais no navegador.>
```
