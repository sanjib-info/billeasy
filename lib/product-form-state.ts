export type ProductField = "name" | "unitPrice" | "taxRate" | "defaultQuantity";

export type ProductActionState = {
  message: string | null;
  fieldErrors: Partial<Record<ProductField, string>>;
};

export const initialProductActionState: ProductActionState = {
  message: null,
  fieldErrors: {},
};
