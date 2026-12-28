# Arquitetura e Especificação por Arquivo

Este documento detalha **o que cada arquivo deve fazer**, o que recebe/retorna, suas regras de borda e o que **não** deve entrar nele. A meta é manter o projeto enxuto, testável e fácil de explicar em entrevista.

---

## 1. Visão geral (fluxo de dados e fronteira de segurança)

```mermaid
flowchart LR
    U["Pessoa usuária"] --> UI["App / Componentes React"]
    UI --> RHF["CheckoutForm (RHF + Zod)"]
    RHF -->|"BuyerData validado"| Hook["useCheckout (useReducer)"]
    Hook --> Factory["services/payment/index.ts"]
    Factory -->|VITE_PAYMENT_MODE=mock| Mock["mock.ts (simulação rotulada)"]
    Factory -->|VITE_PAYMENT_MODE=sandbox| GW["gateway.ts (SDK client-side)"]
    GW -->|"Somente chave pública + prepay_id"| API["Gateway Sandbox"]
    Backend["POST /trade/create (security_key)"] -. "Exclusivo server-side (fora do escopo)" .-> API
```

### Por que essa divisão?
- Componentes **não** sabem se estão falando com Pagsmile, Juntos Se Faz ou Mock.
- Lógica de validação e formatação fica em funções puras — trivial de testar com Vitest.
- Estado do checkout vive num `useReducer` — impede estados impossíveis (ex.: `loading` + `succeeded` ao mesmo tempo).
- Variáveis de ambiente entram em **um único arquivo** (`services/payment/env.ts`).

---

## 2. Máquina de estados do checkout

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> loading_sdk: SUBMIT (modo sandbox, SDK ainda não carregado)
    idle --> processing: SUBMIT (modo mock ou SDK pronto)
    loading_sdk --> processing: SDK_READY
    loading_sdk --> failed: SDK_ERROR
    processing --> initiated: PAYMENT_INITIATED
    processing --> succeeded: PAYMENT_SUCCEEDED
    processing --> cancelled: PAYMENT_CANCELLED
    processing --> failed: PAYMENT_FAILED
    initiated --> succeeded: PAYMENT_SUCCEEDED
    initiated --> failed: PAYMENT_FAILED
    initiated --> cancelled: PAYMENT_CANCELLED
    initiated --> idle: RESET
    failed --> idle: RETRY
    cancelled --> idle: RETRY
    succeeded --> idle: RESET
```

Regras invariantes:
- Só é permitido disparar `SUBMIT` quando `status === 'idle'`. Qualquer clique extra em `loading_sdk` ou `processing` é ignorado.
- Em `RETRY`, mantém o produto selecionado para a pessoa não perder o contexto.
- Em `RESET` (após sucesso), limpa o resultado e volta ao início.

---

## 3. Árvore completa de arquivos

```text
checkout-frontend-challenge/
├── .env.example
├── .gitignore
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── README.md
├── ROADMAP.md
├── docs/
│   ├── ARQUITETURA.md
│   └── DEFESA-ENTREVISTA.md
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── types/
    │   └── checkout.ts
    ├── data/
    │   └── products.ts
    ├── utils/
    │   └── format.ts
    ├── schemas/
    │   └── checkout.ts
    ├── services/
    │   └── payment/
    │       ├── env.ts
    │       ├── types.ts
    │       ├── mock.ts
    │       ├── gateway.ts          # renomear para pagsmile.ts ou juntossefaz.ts
    │       └── index.ts
    ├── hooks/
    │   └── useCheckout.ts
    ├── components/
    │   ├── ui/
    │   │   ├── Alert.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Button.tsx
    │   │   └── Input.tsx
    │   ├── DemoModeBanner.tsx
    │   ├── ProductSelector.tsx
    │   ├── OrderSummary.tsx
    │   ├── CheckoutForm.tsx
    │   └── PaymentStatusView.tsx
    ├── test/
    │   └── setup.ts
    └── __tests__/
        ├── checkoutSchema.test.ts
        ├── useCheckout.test.ts
        └── CheckoutFlow.test.tsx
```

---

## 4. Detalhamento arquivo por arquivo

### Configuração e raiz

#### `.gitignore`
- **Faz:** ignora `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, arquivos de cobertura e metadados de editor/SO.
- **Não faz:** nunca ignora `.env.example`.

#### `.env.example`
- **Faz:** lista apenas variáveis **públicas** (`VITE_*`) necessárias no navegador, com valores fictícios e comentários curtos.
- **Regra:** zero `security_key`, `client_secret`, token privado ou senha.

#### `index.html`
- **Faz:** idioma `lang="pt-BR"`, `<title>` claro, meta viewport para mobile, `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- **Não faz:** não colocar `<script>` da gateway direto no HTML se o carregamento dinâmico no adapter permitir tratar erro/timeout/adblock (melhor UX).

#### `vite.config.ts`
- **Faz:** plugin React, plugin Tailwind (`@tailwindcss/vite`) e bloco `test` do Vitest (`environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`, `globals: true`).

#### `src/index.css`
- **Faz:** `@import "tailwindcss";` e no máximo ajustes base de tipografia, foco visível (`focus-visible`) e fundo/cor padrão.
- **Não faz:** não espalhar CSS customizado gigante quando utilitários Tailwind resolvem.

#### `src/main.tsx`
- **Faz:** monta `<App />` dentro de `<StrictMode>` em `#root`.

---

### Tipos, catálogo, utilitários e validação

#### `src/types/checkout.ts`
- **Faz:** centraliza os tipos de domínio compartilhados por toda a aplicação.
- **Exporta:**
  - `PaymentMethod = 'pix' | 'card'` (ajustar conforme gateway escolhida)
  - `Product`: `{ id, name, description, priceCents, features, badge? }`
  - `BuyerFormData`: `{ fullName, email, cpf, phone, postalCode?, paymentMethod, mockOutcome? }`
  - `CheckoutStatus`: `'idle' | 'loading_sdk' | 'processing' | 'initiated' | 'succeeded' | 'cancelled' | 'failed'`
  - `PaymentResult`: união discriminada `{ status: 'initiated' | 'succeeded' | 'cancelled' | 'failed'; mode: 'sandbox' | 'mock'; referenceId?: string; message: string; code?: string; instructions?: string }`
  - `CheckoutState`: `{ status, result, errorMessage }`
- **Não faz:** nenhuma lógica em tempo de execução.

#### `src/data/products.ts`
- **Faz:** catálogo estático com 2–3 produtos/planos digitais realistas (ex.: Plano Starter, Plano Pro, Plano Equipe).
- **Regra:** preço sempre em **centavos** (`priceCents: 4990` = R$ 49,90) para evitar erro de ponto flutuante (`0.1 + 0.2 !== 0.3`).
- **Não faz:** não faz fetch nem depende de API externa.

#### `src/utils/format.ts`
- **Faz:** funções puras de formatação, limpeza e validação algorítmica.
- **Exporta:**
  - `onlyDigits(value: string): string`
  - `formatCurrencyBRL(cents: number): string` (via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`)
  - `maskCpf(value: string): string` → `000.000.000-00`
  - `maskPhone(value: string): string` → `(00) 00000-0000` / `(00) 0000-0000`
  - `maskCep(value: string): string` → `00000-000`
  - `isValidCpf(value: string): boolean` (checa tamanho 11, rejeita dígitos repetidos e valida os 2 dígitos verificadores)
- **Não faz:** não muta estado React, não faz log.

#### `src/schemas/checkout.ts`
- **Faz:** schema Zod único para o formulário de checkout.
- **Exporta:** `checkoutSchema`, `CheckoutSchemaInput` (inferido via `z.infer`).
- **Validações obrigatórias:**
  - `fullName`: trim, mínimo 2 palavras / 5 caracteres.
  - `email`: formato válido.
  - `cpf`: `isValidCpf` (mensagem amigável: `"Informe um CPF válido"`).
  - `phone`: 10 ou 11 dígitos.
  - `postalCode`: opcional ou 8 dígitos (conforme exigência da gateway).
  - `paymentMethod`: enum suportado.
  - `mockOutcome`: opcional (usado só em modo `mock`).
- **Regra:** mensagens em português claro, sem jargão técnico.

---

### Camada de pagamento (`src/services/payment/`)

#### `src/services/payment/env.ts`
- **Faz:** único ponto que lê `import.meta.env`, faz parse seguro e expõe um objeto tipado `paymentEnv`.
- **Exporta:**
  - `paymentMode`: `'sandbox' | 'mock'` (fallback seguro: `'mock'`)
  - `provider`: `'pagsmile' | 'juntossefaz'`
  - variáveis públicas (`appId`, `publicKey`, `env`, `regionCode`, `prepayId?`)
- **Regra:** nunca referenciar nem esperar variáveis sem prefixo `VITE_`. Se `paymentMode === 'sandbox'` e faltar chave pública obrigatória, expõe uma lista `missingVars: string[]` para a UI mostrar mensagem clara em vez de quebrar com tela branca.

#### `src/services/payment/types.ts`
- **Faz:** contrato comum entre o hook e qualquer gateway.
- **Exporta:**
  - `PaymentRequest`: `{ orderId, product, quantity, totalCents, buyer, mockOutcome? }`
  - `PaymentGateway`:
    ```ts
    export interface PaymentGateway {
      readonly mode: 'sandbox' | 'mock';
      readonly providerName: string;
      readonly requiresSdkLoad: boolean;
      readonly configurationError?: string;
      init?: () => Promise<void>;
      pay: (request: PaymentRequest) => Promise<PaymentResult>;
    }
    ```

#### `src/services/payment/mock.ts`
- **Faz:** implementação transparente para demonstração client-side quando a gateway exige geração server-side do pedido (como o `prepay_id` na Pagsmile).
- **Comportamento:**
  - aguarda um delay curto (ex.: `600–900ms`) para tornar o estado `processing` visível;
  - retorna o desfecho escolhido explicitamente no painel de simulação (`succeeded`, `initiated`, `cancelled` ou `failed`);
  - toda mensagem e `referenceId` carrega prefixo claro (`DEMO-...`) e `mode: 'mock'`.
- **Não faz:** nunca finge ser resposta real da Pagsmile/Juntos Se Faz, nunca salva nada em `localStorage`, nunca loga CPF.

#### `src/services/payment/gateway.ts` *(renomear para `pagsmile.ts` ou `juntossefaz.ts`)*
- **Faz:** adapter real da gateway escolhida no ambiente de testes.
- **Para Pagsmile (verificado na doc pública):**
  - `init()`: injeta dinamicamente o script do SDK (`https://checkout.pagsmile.com/public/pagsmileSDK/outboundlibs/pagsmileSDK.min.js` ou o URL da doc atual da modalidade escolhida) com proteção contra carregamento duplicado, `onerror` e timeout (ex.: 10s).
  - `configurationError`: se faltar `VITE_PAGSMILE_APP_ID`, `VITE_PAGSMILE_PUBLIC_KEY` ou `VITE_PAGSMILE_PREPAY_ID`, retorna texto explicando que o `prepay_id` exige `POST /trade/create` server-side e sugerindo `VITE_PAYMENT_MODE=mock` ou o fornecimento de um `prepay_id` gerado externamente no sandbox.
  - `pay(request)`: inicializa `Pagsmile.setPublishableKey({ app_id, public_key, env: 'sandbox', region_code, prepay_id, ... })`, executa `clientInstance.createOrder(...)` e **mapeia** o retorno/erro para o contrato interno `PaymentResult` (`initiated` | `succeeded` | `cancelled` | `failed`).
- **Para Juntos Se Faz:** ajustar assim que conferir o link do e-mail do desafio, mantendo a mesma interface `PaymentGateway`.
- **Não faz:** nunca chama `POST /trade/create` do navegador e nunca recebe `security_key`.

#### `src/services/payment/index.ts`
- **Faz:** factory `createPaymentGateway(): PaymentGateway` usando `paymentEnv`.
- **Benefício:** para trocar de gateway ou alternar `mock` ↔ `sandbox`, nenhum componente muda.

---

### Hook de estado

#### `src/hooks/useCheckout.ts`
- **Faz:** encapsula o `useReducer` do fluxo de pagamento e chama o `PaymentGateway` injetado (facilita testar com mock nos testes unitários!).
- **Exporta:**
  - `checkoutReducer` (função pura exportada para teste unitário direto)
  - `useCheckout(gateway: PaymentGateway)` → `{ state, submitPayment, retry, reset, isBusy }`
- **Regras:**
  - se `gateway.configurationError` existir, transita direto para `failed` com mensagem acionável (sem travar em loading);
  - se `gateway.requiresSdkLoad` e `gateway.init` existir, vai para `loading_sdk` antes de `processing`;
  - ignora `submitPayment` se `state.status` for `loading_sdk` ou `processing` (guard contra clique duplo);
  - nunca inclui dados pessoais no objeto de erro exibido ou logado.

---

### Componentes de UI (`src/components/`)

#### `src/components/ui/Button.tsx`
- **Faz:** botão acessível com variantes (`primary`, `secondary`, `ghost`), estado `isLoading` (spinner + `aria-busy` + `disabled`), altura confortável para toque (`min-h-[44px]`).

#### `src/components/ui/Input.tsx`
- **Faz:** `forwardRef` (essencial para `react-hook-form`!), renderiza `<label htmlFor>`, `<input>`, texto de ajuda opcional e mensagem de erro vinculada por `aria-describedby` + `aria-invalid`.

#### `src/components/ui/Alert.tsx`
- **Faz:** caixa de feedback semântica (`role="alert"` para erro, `role="status"` / `aria-live="polite"` para info/sucesso/aviso).

#### `src/components/ui/Badge.tsx`
- **Faz:** selo visual curto (ex.: `"Sandbox"`, `"Modo demonstração"`, `"Mais escolhido"`).

#### `src/components/DemoModeBanner.tsx`
- **Faz:** exibido **somente** quando `mode === 'mock'`. Explica em 1–2 frases que é simulação local sem envio à gateway e sem cobrança real, e por quê (exigência server-side de criação do pedido / chave secreta).

#### `src/components/ProductSelector.tsx`
- **Faz:** lista os planos/produtos em cards responsivos usando radio inputs acessíveis (suporta setas/teclado). Mostra também o botão "Limpar seleção" (ou permite iniciar sem seleção) para demonstrar claramente o **estado vazio** do resumo.

#### `src/components/OrderSummary.tsx`
- **Faz:** exibe item selecionado, seletor simples de quantidade (`-` / `+`, mín 1 máx 10), subtotal e total recalculado via `formatCurrencyBRL`. Quando não há produto selecionado, renderiza um **estado vazio** claro orientando a escolher um plano.

#### `src/components/CheckoutForm.tsx`
- **Faz:** formulário completo com `react-hook-form` + `zodResolver(checkoutSchema)`.
- **Detalhes importantes:**
  - `noValidate` no `<form>` para usar as mensagens consistentes do Zod em vez dos tooltips nativos do navegador;
  - máscaras aplicadas em `onChange` sem perder cursor/valor;
  - desabilita botão de pagar quando não há produto selecionado **ou** enquanto `isBusy`;
  - no modo `mock`, renderiza um bloco claramente separado ("Opções de simulação") para escolher o retorno (`Sucesso`, `Iniciado`, `Cancelado`, `Falha`);
  - ao falhar validação, foca o primeiro campo inválido (`shouldFocusError: true`, já padrão do RHF).
- **Não faz:** não importa SDK da gateway, não chama `fetch`, não faz `useReducer` de pagamento.

#### `src/components/PaymentStatusView.tsx`
- **Faz:** renderiza o resultado após saída do `idle`:
  - `loading_sdk` / `processing`: mensagem contextual ("Carregando SDK seguro..." / "Processando pagamento...");
  - `initiated`: instruções de pagamento iniciado, referência, badge de modo (`Sandbox` / `Simulação`), botão para voltar;
  - `succeeded`: confirmação visual (deixando **bem claro** se foi `Simulação local` — nunca dizer "Pagamento aprovado pela Pagsmile" em mock), resumo e botão "Fazer novo teste";
  - `cancelled`: aviso neutro + "Voltar ao checkout";
  - `failed`: mensagem amigável + código técnico opcional + **"Tentar novamente"**.
- **Acessibilidade:** região com `aria-live="polite"` e foco movido para o título do resultado ao trocar de etapa.

#### `src/App.tsx`
- **Faz:** cola tudo com clareza:
  - instancia `gateway` uma única vez (`useMemo(() => createPaymentGateway(), [])`);
  - guarda `selectedProductId` (inicia no primeiro plano **ou** vazio — ótimo deixar o usuário ver que o estado vazio existe);
  - guarda `quantity`;
  - layout responsivo: 1 coluna no mobile (`flex-col`), 2 colunas no desktop (`lg:grid-cols-[1fr_360px]`);
  - exibe `DemoModeBanner` se `gateway.mode === 'mock'`;
  - quando `state.status === 'idle'`, mostra seleção + formulário + resumo; fora de `idle`, mostra `PaymentStatusView` (ou overlay/card centralizado) preservando o resumo ao lado no desktop.

---

### Testes (`src/__tests__/`)

#### `src/test/setup.ts`
- **Faz:** importa `@testing-library/jest-dom/vitest`.

#### `src/__tests__/checkoutSchema.test.ts`
- **Cobre:** CPF válido/inválido/repetido, e-mail inválido, nome incompleto, telefone com 10/11 dígitos, formatação BRL (`0`, `4990`, `129900`) e máscaras.

#### `src/__tests__/useCheckout.test.ts`
- **Cobre:** transições do `checkoutReducer` (sucesso, iniciado, cancelado, falha), fluxo `loading_sdk → processing`, proteção contra duplo submit, `retry`, `reset`, erro de configuração do adapter.

#### `src/__tests__/CheckoutFlow.test.tsx`
- **Cobre:** interação real via `@testing-library/user-event`: estado vazio sem produto, validação com mensagens na tela, envio completo em modo mock para `succeeded` (conferindo aviso de simulação), `failed` + botão "Tentar novamente", `cancelled` e `initiated`.

---

## 5. Checklist de segurança client-side (5%)

- [ ] Apenas variáveis `VITE_*` públicas no app e no `.env.example`
- [ ] Nenhuma chave secreta (`security_key`, `client_secret`, token admin) em código, commit ou print
- [ ] Nenhum `console.log` com CPF, telefone, e-mail ou dados de cartão
- [ ] Nenhum dado de pagamento salvo em `localStorage` ou `sessionStorage`
- [ ] Links externos (se houver) com `target="_blank" rel="noopener noreferrer"`
- [ ] Carregamento de script externo com timeout e erro tratado (sem quebrar a tela)
- [ ] Aviso inequívoco quando rodando em modo `mock`
