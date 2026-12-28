# Checkout Front-end — Desafio Técnico

> ⚠️ **Rascunho inicial.** Atualize os campos entre `<...>` ao finalizar a implementação (veja o passo a passo em [ROADMAP.md](./ROADMAP.md)).

Aplicação front-end responsiva de checkout desenvolvida para o desafio técnico de **Desenvolvedor Front-end Júnior**. Permite selecionar um produto/plano, preencher e validar dados do comprador, iniciar o fluxo de pagamento e acompanhar feedbacks visuais claros de cada estado — sem back-end próprio.

## 1. Objetivo

Demonstrar domínio de interface responsiva, acessibilidade, validação de dados, organização de código, segurança no uso client-side e integração com gateway de pagamento no navegador.

## 2. Tecnologias e arquitetura

- **React + TypeScript + Vite**
- **Tailwind CSS** (layout mobile-first)
- **React Hook Form + Zod** (validação declarativa e acessível)
- **Vitest + React Testing Library** (testes de validação, máquina de estados e fluxo)

Detalhes da divisão por arquivo e diagramas em [docs/ARQUITETURA.md](./docs/ARQUITETURA.md).

## 3. Como executar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente (somente chaves públicas)
cp .env.example .env.local

# 3. Rodar em desenvolvimento
npm run dev

# 4. Rodar build de produção
npm run build
```

### Configuração do banco de dados
**Não aplicável.** Este é um desafio exclusivamente front-end, sem servidor próprio nem banco de dados.

### Swagger UI / API
**Não aplicável.** Não há API própria neste repositório. O consumo ocorre apenas via recursos client-side da gateway selecionada (ou modo demonstração local quando a operação exige credencial server-side).

## 4. Variáveis de ambiente

Consulte [`.env.example`](./.env.example). Todas as variáveis expostas ao navegador usam o prefixo `VITE_` e são **públicas**. Nenhuma chave privada (`security_key`, `client_secret` ou token administrativo) deve ser adicionada ao projeto.

## 5. Gateway escolhida e fluxo de pagamentos

- **Gateway:** `<Pagsmile / Juntos Se Faz>`
- **Recurso client-side:** `<ex.: Pagsmile JS SDK em ambiente sandbox>`
- **Cobranças no sandbox:** `<informar se houve qualquer cobrança — ex.: nenhuma cobrança realizada>`

### Limitação server-side e modo demonstração

`<Ajustar conforme a gateway escolhida:>`
Na **Pagsmile**, tanto o SDK JS (`Pagsmile.setPublishableKey`) quanto o checkout hospedado exigem um `prepay_id`, gerado via `POST https://gateway-test.pagsmile.com/trade/create` com autenticação `Basic Base64($app_id:$security_key)`. Como a `security_key` é secreta, **essa chamada não pode ser feita no navegador**.

Por isso, o projeto adota um contrato `PaymentGateway` com dois modos:
- `VITE_PAYMENT_MODE=sandbox`: usa o SDK client-side real com `app_id`, `public_key` e um `prepay_id` opcional gerado externamente no ambiente de testes.
- `VITE_PAYMENT_MODE=mock`: modo demonstração **claramente identificado na interface**, que permite exercitar os estados (`iniciado`, `sucesso`, `cancelado`, `falha`) sem enviar cobrança nem simular aprovação real da gateway.

## 6. Testes

```bash
npm run test
```

Cobre:
- validação de campos (incluindo CPF), máscaras e formatação BRL;
- transições da máquina de estados (`useCheckout`) e bloqueio de clique duplo;
- fluxo completo de checkout via React Testing Library.

## 7. Uso de inteligência artificial

- **Ferramentas utilizadas:** `<ex.: Antigravity/Gemini para planejamento e revisão de arquitetura; ...>`
- **Etapas e finalidade:** `<descrever com honestidade quais partes tiveram apoio de IA>`
- **Revisão e validação:** `<ex.: leitura integral dos módulos, testes automatizados com Vitest/RTL, testes manuais em mobile/desktop e auditoria de segredos no histórico Git>`

## 8. Link da aplicação

- **Aplicação hospedada:** `<https://seu-app.vercel.app>`
- **API hospedada:** Não aplicável (aplicação 100% front-end).
