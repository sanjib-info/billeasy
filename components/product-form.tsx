"use client";

import { useActionState } from "react";
import { createProduct, updateProduct } from "@/lib/actions/products";
import { initialProductActionState } from "@/lib/product-form-state";

export type ProductFormValues = {
  id: string;
  name: string;
  unitPrice: string;
  taxRate: string;
  defaultQuantity: string;
};

export function ProductForm({ product }: { product?: ProductFormValues }) {
  const action = product ? updateProduct : createProduct;
  const [state, formAction, isPending] = useActionState(action, initialProductActionState);

  return (
    <form action={formAction} className="mt-5">
      {product && <input type="hidden" name="productId" value={product.id} />}
      {state.message && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">{state.message}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-stone-700 sm:col-span-2">
          Product name
          <input
            name="name"
            required
            maxLength={191}
            defaultValue={product?.name ?? ""}
            aria-invalid={Boolean(state.fieldErrors.name)}
            aria-describedby={state.fieldErrors.name ? "product-name-error" : undefined}
            className={inputClassName}
          />
          <FieldError id="product-name-error" message={state.fieldErrors.name} />
        </label>

        <label className="block text-sm font-medium text-stone-700">
          Unit price
          <input
            name="unitPrice"
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            required
            defaultValue={product?.unitPrice ?? ""}
            aria-invalid={Boolean(state.fieldErrors.unitPrice)}
            aria-describedby={state.fieldErrors.unitPrice ? "product-price-error" : undefined}
            className={inputClassName}
          />
          <FieldError id="product-price-error" message={state.fieldErrors.unitPrice} />
        </label>

        <label className="block text-sm font-medium text-stone-700">
          Tax rate (%)
          <input
            name="taxRate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            required
            defaultValue={product?.taxRate ?? "0.00"}
            aria-invalid={Boolean(state.fieldErrors.taxRate)}
            aria-describedby={state.fieldErrors.taxRate ? "product-tax-error" : undefined}
            className={inputClassName}
          />
          <FieldError id="product-tax-error" message={state.fieldErrors.taxRate} />
        </label>

        <label className="block text-sm font-medium text-stone-700">
          Default quantity
          <input
            name="defaultQuantity"
            type="number"
            min="0.001"
            step="0.001"
            required
            defaultValue={product?.defaultQuantity ?? "1.000"}
            aria-invalid={Boolean(state.fieldErrors.defaultQuantity)}
            aria-describedby={state.fieldErrors.defaultQuantity ? "product-quantity-error" : undefined}
            className={inputClassName}
          />
          <FieldError id="product-quantity-error" message={state.fieldErrors.defaultQuantity} />
        </label>
      </div>

      <p className="mt-3 text-xs text-stone-500">Tax rate is saved as a percentage only. BillEasy does not calculate tax.</p>
      <button type="submit" disabled={isPending} className="mt-5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">
        {isPending ? "Saving…" : product ? "Save changes" : "Add product"}
      </button>
    </form>
  );
}

const inputClassName = "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <span id={id} className="mt-1 block text-xs font-normal text-red-700">{message}</span>;
}
