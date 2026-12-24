export type CustomerField = "name" | "phone";

export type CustomerActionState = {
  message: string | null;
  fieldErrors: Partial<Record<CustomerField, string>>;
};

export const initialCustomerActionState: CustomerActionState = {
  message: null,
  fieldErrors: {},
};
