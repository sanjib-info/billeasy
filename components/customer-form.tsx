"use client";

import { useActionState } from "react";
import { createCustomer, updateCustomer } from "@/lib/actions/customers";
import { initialCustomerActionState } from "@/lib/customer-form-state";

export type CustomerFormValues = {
  id: string;
  name: string;
  phone: string;
};

export function CustomerForm({ customer }: { customer?: CustomerFormValues }) {
  const action = customer ? updateCustomer : createCustomer;
  const [state, formAction, isPending] = useActionState(action, initialCustomerActionState);

  return (
    <form action={formAction} className="mt-5">
      {customer && <input type="hidden" name="customerId" value={customer.id} />}
      {state.message && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">{state.message}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-700">
          Customer name
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={191}
            defaultValue={customer?.name ?? ""}
            aria-invalid={Boolean(state.fieldErrors.name)}
            aria-describedby={state.fieldErrors.name ? "customer-name-error" : undefined}
            className={inputClassName}
          />
          <FieldError id="customer-name-error" message={state.fieldErrors.name} />
        </label>

        <label className="block text-sm font-medium text-stone-700">
          Phone number
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            maxLength={30}
            defaultValue={customer?.phone ?? ""}
            aria-invalid={Boolean(state.fieldErrors.phone)}
            aria-describedby={state.fieldErrors.phone ? "customer-phone-error" : "customer-phone-help"}
            className={inputClassName}
          />
          <FieldError id="customer-phone-error" message={state.fieldErrors.phone} />
          {!state.fieldErrors.phone && <span id="customer-phone-help" className="mt-1 block text-xs font-normal text-stone-500">Use 7 to 15 digits. Spaces and hyphens are fine.</span>}
        </label>
      </div>

      <button type="submit" disabled={isPending} className="mt-5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
        {isPending ? "Saving…" : customer ? "Save changes" : "Add customer"}
      </button>
    </form>
  );
}

const inputClassName = "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <span id={id} className="mt-1 block text-xs font-normal text-red-700">{message}</span>;
}
