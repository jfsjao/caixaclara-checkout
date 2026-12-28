import type { Product } from "../types/checkout";

export const products: Product[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "O kit básico para organizar suas finanças.",
    priceCents: 4900,
    features: [
      "Planilha automática de fluxo de caixa",
      "Guia rápido em PDF",
      "Licença vitalícia (1 pessoa)",
    ],
  },
  {
    id: "completo",
    name: "Completo",
    description: "Mais clareza para planejar e acompanhar seu negócio.",
    priceCents: 9900,
    features: [
      "Tudo do Essencial",
      "Projeção de impostos (DAS)",
      "Metas e dashboard mensal",
      "Atualizações por 1 ano",
    ],
    badge: "Recomendado",
  },
  {
    id: "equipe",
    name: "Equipe",
    description: "Para dividir a rotina financeira com seu time.",
    priceCents: 19900,
    features: [
      "Tudo do Completo",
      "Até 5 licenças",
      "Checklist de fechamento mensal",
      "Suporte por e-mail prioritário",
    ],
  },
];
