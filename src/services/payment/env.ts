const mode = import.meta.env.VITE_PAYMENT_MODE;
const provider = import.meta.env.VITE_PAYMENT_PROVIDER;

export interface PaymentEnvironment {
  mode: "mock" | "sandbox";
  provider: "pagsmile" | "juntossefaz";
  pagsmile: {
    appId?: string;
    publicKey?: string;
    environment: string;
    region: string;
    prepayId?: string;
  };
}

export const paymentEnv: PaymentEnvironment = {
  mode: mode === "sandbox" ? ("sandbox" as const) : ("mock" as const),
  provider:
    provider === "juntossefaz"
      ? ("juntossefaz" as const)
      : ("pagsmile" as const),
  pagsmile: {
    appId: import.meta.env.VITE_PAGSMILE_APP_ID,
    publicKey: import.meta.env.VITE_PAGSMILE_PUBLIC_KEY,
    environment: import.meta.env.VITE_PAGSMILE_ENV || "sandbox",
    region: import.meta.env.VITE_PAGSMILE_REGION || "BRA",
    prepayId: import.meta.env.VITE_PAGSMILE_PREPAY_ID,
  },
};
