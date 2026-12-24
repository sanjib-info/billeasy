export type BillField = "templateId" | "lineItems" | "discount" | "customerName" | "customerPhone";

export type BillActionState = {
  message: string | null;
  fieldErrors: Partial<Record<BillField, string>>;
};

export const initialBillActionState: BillActionState = {
  message: null,
  fieldErrors: {},
};
