export const paymentModes = ["CASH", "UPI", "CARD", "NET_BANKING", "OTHER"] as const;

export const paymentModeLabels = {
  CASH: "Cash",
  UPI: "UPI",
  CARD: "Card",
  NET_BANKING: "Net banking",
  OTHER: "Other",
};

export type BillStatusActionState = {
  message: string | null;
  success: boolean;
};

export const initialBillStatusState: BillStatusActionState = { message: null, success: false };
