# Guia Rápido de Defesa Técnica (Entrevista)

Leia antes da entrevista para defender **cada decisão** do projeto com tranquilidade e sem enrolação.

---

### 1. Por que você não chamou a API da Juntos Se Faz direto no front-end?

> Porque a API exige `Authorization: Bearer SEU_TOKEN`, e esse token é privado — tudo que roda no navegador pode ser lido no DevTools ou no bundle. Além disso, verifiquei o endpoint via `OPTIONS`: ele respondeu HTTP/2 401, sem `Access-Control-Allow-Origin`, com `cross-origin-resource-policy: same-origin`, então o CORS bloqueia a chamada direta. Como o desafio não possui back-end próprio, isolei a fronteira via `PaymentGateway` e mantive um modo demonstração claramente rotulado, sem expor credenciais nem realizar cobranças.

_(Se tiver usado Juntos Se Faz com fluxo client-side puro, adapte com o que o link oficial realmente exigir.)_

### 2. Por que usar `useReducer` (máquina de estados) em vez de vários `useState`?

> Com vários booleans (`isLoading`, `isSuccess`, `isError`, `isCancelled`), é fácil cair em estados impossíveis — tipo `isLoading: true` e `isError: true` ao mesmo tempo. Com um único `status` discriminado no `useReducer`, cada transição é explícita, fácil de testar isoladamente e o guard contra clique duplo fica num lugar só.

### 3. Por que criar a interface `PaymentGateway` se hoje só tem uma gateway?

> Dois motivos reais: primeiro, desacoplar os componentes React da gateway (hoje tenho dois adapters de verdade: `sandbox` e `mock`); segundo, permitir injetar um fake nos testes unitários sem depender de rede ou script externo.

### 4. Como você garante que o usuário não paga duas vezes ao clicar rápido?

> Em duas camadas: na UI, o botão fica `disabled` e com `aria-busy` quando `isBusy` é verdadeiro; no hook (`useCheckout`), a ação `SUBMIT` é ignorada se o estado atual for `loading_sdk` ou `processing`. Em produção com back-end real, a terceira camada seria uma **chave de idempotência** (`out_trade_no` / `Idempotency-Key`) no servidor.

### 5. Por que preços em centavos (`priceCents`)?

> Para evitar erro de ponto flutuante em JavaScript (`0.1 + 0.2 = 0.30000000000000004`). Guardo como inteiro em centavos e só converto na hora de exibir com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.

### 6. Como você validou os dados do formulário?

> Com `react-hook-form` + `zod`. Uso o `zod` como fonte única de validação (mensagens em português, CPF com validação de dígitos verificadores e rejeição de sequências repetidas como `111.111.111-11`). Desativei a validação nativa (`noValidate`) para garantir feedback consistente e acessível (`aria-invalid` + `aria-describedby` + foco no primeiro erro).

### 7. Quais estados de tela você tratou?

> Todos os 4 estados básicos de interface — **vazio** (sem plano selecionado), **carregando** (carregando SDK / processando), **erro** (com mensagem acionável e botão "Tentar novamente") e **dados** — além dos estados específicos de pagamento (**iniciado/pendente**, **sucesso**, **cancelado**, **falha**).

### 8. Como você usou IA nesse projeto e como validou?

> _(Preencher com um exemplo real do que aconteceu de fato enquanto você codou!)_
> Ex.: "Usei IA para estruturar o roadmap inicial, revisar a separação de arquivos e acelerar boilerplate de testes. Revisei cada módulo, testei o fluxo manualmente no mobile e desktop, conferi os limites de segurança no histórico Git e rodei a suíte Vitest/RTL."
> **Dica:** lembre de **um erro ou ajuste real** que você pegou na IA durante o desenvolvimento — entrevistadores adoram ouvir isso.
