import { useCallback, useReducer, useRef } from "react";
import type {
  PaymentRequest,
  PaymentResult,
  CheckoutStatus,
} from "../types/checkout";
import type { PaymentGateway } from "../services/payment/types";

export interface CheckoutState {
  status: CheckoutStatus;
  result?: PaymentResult;
}

export type CheckoutAction =
  | { type: "PROCESSING" }
  | { type: "RESULT"; result: PaymentResult }
  | { type: "RESET" };

const initialState: CheckoutState = { status: "idle" };

export function checkoutReducer(
  state: CheckoutState,
  action: CheckoutAction,
): CheckoutState {
  if (action.type === "PROCESSING") return { status: "processing" };
  if (action.type === "RESET") return initialState;
  return { status: action.result.status, result: action.result };
}

export function useCheckout(gateway: PaymentGateway) {
  const [state, dispatch] = useReducer(checkoutReducer, initialState);
  const busyRef = useRef(false);

  const submitPayment = useCallback(
    async (request: PaymentRequest) => {
      if (busyRef.current || state.status === "processing") return;

      if (gateway.configurationError) {
        dispatch({
          type: "RESULT",
          result: {
            status: "failed",
            mode: gateway.mode,
            message: gateway.configurationError,
            code: "PAYMENT_CONFIGURATION",
          },
        });
        return;
      }

      busyRef.current = true;
      dispatch({ type: "PROCESSING" });

      try {
        if (gateway.requiresSdkLoad && gateway.init) await gateway.init();
        const result = await gateway.pay(request);
        dispatch({ type: "RESULT", result });
      } catch {
        dispatch({
          type: "RESULT",
          result: {
            status: "failed",
            mode: gateway.mode,
            message: "Não foi possível processar o pagamento. Tente novamente.",
            code: "PAYMENT_PROCESSING_ERROR",
          },
        });
      } finally {
        busyRef.current = false;
      }
    },
    [gateway, state.status],
  );

  const reset = useCallback(() => {
    busyRef.current = false;
    dispatch({ type: "RESET" });
  }, []);

  return {
    state,
    submitPayment,
    reset,
    isBusy: state.status === "processing",
  };
}
