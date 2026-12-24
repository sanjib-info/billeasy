"use client";

import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBill } from "@/lib/actions/bills";
import { initialBillActionState } from "@/lib/bill-form-state";

export type BillProductOption = {
  id: string;
  name: string;
  unitPrice: string;
  taxRate: string;
  defaultQuantity: string;
};

export type BillCustomerOption = {
  id: string;
  name: string;
  phone: string;
};

export type BillTemplateOption = {
  id: string;
  name: string;
  shopName: string;
  isDefault: boolean;
};

type BillLineDraft = {
  productId: string;
  quantity: string;
};

type BillDraft = {
  templateId: string;
  lines: BillLineDraft[];
  discount: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
};

export function BillComposer({
  userId,
  products,
  customers,
  templates,
  createdBillNumber,
}: {
  userId: string;
  products: BillProductOption[];
  customers: BillCustomerOption[];
  templates: BillTemplateOption[];
  createdBillNumber?: string;
}) {
  const router = useRouter();
  const productCacheKey = `billeasy:products:${userId}`;
  const draftKey = `billeasy:bill-draft:${userId}`;
  const firstTemplateId = templates.find((template) => template.isDefault)?.id ?? templates[0]?.id ?? "";
  const [state, formAction, isPending] = useActionState(createBill, initialBillActionState);
  const [cachedProducts, setCachedProducts] = useState<BillProductOption[] | null>(null);
  const [templateId, setTemplateId] = useState(firstTemplateId);
  const [lines, setLines] = useState<BillLineDraft[]>([]);
  const [search, setSearch] = useState("");
  const [discount, setDiscount] = useState("0.00");
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [createdNotice, setCreatedNotice] = useState(createdBillNumber);

  useEffect(() => {
    if (createdBillNumber) {
      removeStorageKey(draftKey);
      startTransition(() => {
        setLines([]);
        setDiscount("0.00");
        setCustomerId("");
        setCustomerName("");
        setCustomerPhone("");
        setTemplateId(firstTemplateId);
        setDraftLoaded(true);
      });
      router.replace("/bills/new", { scroll: false });
      return;
    }

    let restoredDraft: BillDraft | null = null;
    try {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft) {
        const parsed: unknown = JSON.parse(savedDraft);
        if (isBillDraft(parsed)) restoredDraft = parsed;
      }
    } catch {
      removeStorageKey(draftKey);
    }

    startTransition(() => {
      if (restoredDraft) {
        setTemplateId(templates.some((template) => template.id === restoredDraft?.templateId) ? restoredDraft.templateId : firstTemplateId);
        setLines(restoredDraft.lines);
        setDiscount(restoredDraft.discount);
        setCustomerId(restoredDraft.customerId);
        setCustomerName(restoredDraft.customerName);
        setCustomerPhone(restoredDraft.customerPhone);
      }
      setDraftLoaded(true);
    });
  }, [createdBillNumber, draftKey, firstTemplateId, router, templates]);

  useEffect(() => {
    const updateNetworkState = () => {
      const offline = !navigator.onLine;
      setIsOffline(offline);
      if (!offline) {
        setCachedProducts(null);
        saveStorageValue(productCacheKey, products);
        return;
      }

      try {
        const savedProducts = localStorage.getItem(productCacheKey);
        if (savedProducts) {
          const parsed: unknown = JSON.parse(savedProducts);
          if (isProductList(parsed)) setCachedProducts(parsed);
        }
      } catch {
        setCachedProducts(null);
      }
    };

    updateNetworkState();
    window.addEventListener("online", updateNetworkState);
    window.addEventListener("offline", updateNetworkState);
    return () => {
      window.removeEventListener("online", updateNetworkState);
      window.removeEventListener("offline", updateNetworkState);
    };
  }, [productCacheKey, products]);

  const availableProducts = isOffline && cachedProducts ? cachedProducts : products;

  useEffect(() => {
    if (!draftLoaded) return;
    const draft: BillDraft = { templateId, lines, discount, customerId, customerName, customerPhone };
    saveStorageValue(draftKey, draft);
  }, [customerId, customerName, customerPhone, discount, draftKey, draftLoaded, lines, templateId]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return availableProducts
      .filter((product) => !query || product.name.toLowerCase().includes(query))
      .slice(0, 8);
  }, [availableProducts, search]);

  const matchingCustomers = useMemo(() => {
    const query = normalizePhone(customerPhone);
    if (!query) return [];
    return customers.filter((customer) => normalizePhone(customer.phone).includes(query)).slice(0, 5);
  }, [customerPhone, customers]);

  const selectedCustomer = customers.find((customer) => customer.id === customerId)
    ?? customers.find((customer) => normalizePhone(customer.phone) === normalizePhone(customerPhone));

  const totals = useMemo(() => {
    let subtotal = 0;
    let tax = 0;
    for (const line of lines) {
      const product = availableProducts.find((item) => item.id === line.productId);
      if (!product) continue;
      const amount = roundMoney(Number(product.unitPrice) * Number(line.quantity));
      subtotal += amount;
      tax += roundMoney(amount * Number(product.taxRate) / 100);
    }
    subtotal = roundMoney(subtotal);
    tax = roundMoney(tax);
    const parsedDiscount = Number(discount);
    const safeDiscount = Number.isFinite(parsedDiscount) ? parsedDiscount : 0;
    return { subtotal, tax, discount: safeDiscount, total: roundMoney(subtotal + tax - safeDiscount) };
  }, [availableProducts, discount, lines]);

  function addProduct(product: BillProductOption) {
    setCreatedNotice(undefined);
    setLines((currentLines) => {
      const existing = currentLines.find((line) => line.productId === product.id);
      if (existing) {
        return currentLines.map((line) => line.productId === product.id
          ? { ...line, quantity: (Number(line.quantity) + Number(product.defaultQuantity)).toFixed(3) }
          : line);
      }
      return [...currentLines, { productId: product.id, quantity: product.defaultQuantity }];
    });
  }

  function updateQuantity(productId: string, quantity: string) {
    setCreatedNotice(undefined);
    setLines((currentLines) => currentLines.map((line) => line.productId === productId ? { ...line, quantity } : line));
  }

  function removeProduct(productId: string) {
    setCreatedNotice(undefined);
    setLines((currentLines) => currentLines.filter((line) => line.productId !== productId));
  }

  const lineSummary = lines.map((line) => ({ productId: line.productId, quantity: line.quantity }));

  return (
    <form action={formAction} className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <input type="hidden" name="lineItems" value={JSON.stringify(lineSummary)} />
      <input type="hidden" name="customerId" value={selectedCustomer?.id ?? ""} />
      <input type="hidden" name="customerName" value={selectedCustomer ? "" : customerName} />
      <input type="hidden" name="customerPhone" value={selectedCustomer ? "" : customerPhone} />

      <div className="space-y-6">
        {createdNotice && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">Bill {createdNotice} was saved as unpaid.</p>}
        {isOffline && <p role="status" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-950">You are offline. Cached products and this draft are available; saving the bill needs a connection.</p>}
        {state.message && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{state.message}</p>}

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Products</h2>
              <p className="mt-1 text-sm text-stone-500">Search and tap a product to add it.</p>
            </div>
            <Link href="/products" className="text-sm font-semibold text-emerald-800 hover:underline">Manage products</Link>
          </div>
          <label className="mt-4 block text-sm font-medium text-stone-700">
            Search products
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Type a product name" className={inputClassName} />
          </label>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {filteredProducts.map((product) => (
              <button key={product.id} type="button" onClick={() => addProduct(product)} className="rounded-lg border border-stone-200 px-3 py-3 text-left hover:border-emerald-500 hover:bg-emerald-50">
                <span className="block font-medium text-stone-900">{product.name}</span>
                <span className="mt-1 block text-xs text-stone-500">₹{product.unitPrice} each · {product.taxRate}% tax</span>
              </button>
            ))}
            {filteredProducts.length === 0 && <p className="rounded-lg border border-dashed border-stone-200 px-4 py-6 text-sm text-stone-500 sm:col-span-2">No matching products. Add products first, or change your search.</p>}
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Items on this bill</h2>
          {lines.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-stone-200 px-4 py-8 text-center text-sm text-stone-500">Tap a product above to add it to the bill.</p>
          ) : (
            <div className="mt-4 divide-y divide-stone-100">
              {lines.map((line) => {
                const product = availableProducts.find((item) => item.id === line.productId);
                if (!product) return null;
                return (
                  <article key={line.productId} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_140px_110px_auto] sm:items-center">
                    <div>
                      <h3 className="font-medium">{product.name}</h3>
                      <p className="mt-1 text-xs text-stone-500">₹{product.unitPrice} each</p>
                    </div>
                    <label className="text-xs font-medium text-stone-500">
                      Quantity
                      <input type="number" min="0.001" step="0.001" value={line.quantity} onChange={(event) => updateQuantity(line.productId, event.target.value)} className={smallInputClassName} />
                    </label>
                    <p className="text-sm font-semibold">{formatMoney(roundMoney(Number(product.unitPrice) * Number(line.quantity)))}</p>
                    <button type="button" onClick={() => removeProduct(line.productId)} className="rounded-md px-2 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>
                  </article>
                );
              })}
            </div>
          )}
          {state.fieldErrors.lineItems && <p className="mt-3 text-sm text-red-700">{state.fieldErrors.lineItems}</p>}
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Customer (optional)</h2>
          <p className="mt-1 text-sm text-stone-500">Find a saved customer by phone or add a new one.</p>
          <label className="mt-4 block text-sm font-medium text-stone-700">
            Customer phone
            <input type="tel" autoComplete="tel" inputMode="tel" value={customerPhone} onChange={(event) => { setCustomerId(""); setCustomerPhone(event.target.value); setCreatedNotice(undefined); }} className={inputClassName} placeholder="Phone number" />
            {state.fieldErrors.customerPhone && <span className="mt-1 block text-xs font-normal text-red-700">{state.fieldErrors.customerPhone}</span>}
          </label>
          {!selectedCustomer && matchingCustomers.length > 0 && (
            <div className="mt-2 rounded-lg border border-stone-200 bg-stone-50 p-2">
              <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-stone-500">Saved customers</p>
              {matchingCustomers.map((customer) => (
                <button key={customer.id} type="button" onClick={() => { setCustomerId(customer.id); setCustomerName(""); setCustomerPhone(customer.phone); setCreatedNotice(undefined); }} className="block w-full rounded-md px-2 py-2 text-left text-sm hover:bg-white">
                  <span className="font-medium">{customer.name}</span><span className="ml-2 text-stone-500">{customer.phone}</span>
                </button>
              ))}
            </div>
          )}
          {selectedCustomer ? (
            <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">Using {selectedCustomer.name} · {selectedCustomer.phone}</p>
          ) : customerPhone.trim() && normalizePhone(customerPhone).replace(/\D/g, "").length >= 7 ? (
            <label className="mt-3 block text-sm font-medium text-stone-700">
              New customer name
              <input value={customerName} onChange={(event) => { setCustomerName(event.target.value); setCreatedNotice(undefined); }} maxLength={191} className={inputClassName} placeholder="Customer name" />
              <span className="mt-1 block text-xs font-normal text-stone-500">This customer will be saved to your customer list with the bill.</span>
              {state.fieldErrors.customerName && <span className="mt-1 block text-xs font-normal text-red-700">{state.fieldErrors.customerName}</span>}
            </label>
          ) : null}
        </section>
      </div>

      <aside className="h-fit rounded-xl border border-stone-200 bg-white p-5 sm:p-6 xl:sticky xl:top-6">
        <h2 className="text-lg font-semibold">Bill summary</h2>
        <label className="mt-4 block text-sm font-medium text-stone-700">
          Bill template
          <select name="templateId" value={templateId} onChange={(event) => { setTemplateId(event.target.value); setCreatedNotice(undefined); }} className={inputClassName}>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name} · {template.shopName}</option>)}
          </select>
          {state.fieldErrors.templateId && <span className="mt-1 block text-xs font-normal text-red-700">{state.fieldErrors.templateId}</span>}
        </label>

        <label className="mt-5 block text-sm font-medium text-stone-700">
          Discount
          <input name="discount" type="number" min="0" step="0.01" value={discount} onChange={(event) => { setDiscount(event.target.value); setCreatedNotice(undefined); }} className={inputClassName} />
          {state.fieldErrors.discount && <span className="mt-1 block text-xs font-normal text-red-700">{state.fieldErrors.discount}</span>}
        </label>

        <dl className="mt-6 space-y-3 border-t border-stone-100 pt-5 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-stone-500">Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-stone-500">Tax (saved product rates)</dt><dd>{formatMoney(totals.tax)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-stone-500">Discount</dt><dd>−{formatMoney(totals.discount)}</dd></div>
          <div className="flex justify-between gap-3 border-t border-stone-100 pt-4 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(totals.total)}</dd></div>
        </dl>
        <p className="mt-3 text-xs leading-5 text-stone-500">The total must be above zero. BillEasy records this bill; it does not collect payment.</p>
        <button type="submit" disabled={isPending || lines.length === 0 || templates.length === 0} className="mt-5 w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
          {isPending ? "Saving bill…" : "Save bill as unpaid"}
        </button>
      </aside>
    </form>
  );
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return phone.trim().startsWith("+") ? `+${digits}` : digits;
}

function saveStorageValue(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeStorageKey(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    return false;
  }
  return true;
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

function isBillDraft(value: unknown): value is BillDraft {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const draft = value as Record<string, unknown>;
  if (typeof draft.templateId !== "string" || typeof draft.discount !== "string") return false;
  if (typeof draft.customerId !== "string" || typeof draft.customerName !== "string" || typeof draft.customerPhone !== "string") return false;
  return Array.isArray(draft.lines) && draft.lines.every((line) => {
    if (typeof line !== "object" || line === null || Array.isArray(line)) return false;
    const item = line as Record<string, unknown>;
    return typeof item.productId === "string" && typeof item.quantity === "string";
  });
}

function isProductList(value: unknown): value is BillProductOption[] {
  return Array.isArray(value) && value.every((item) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) return false;
    const product = item as Record<string, unknown>;
    return typeof product.id === "string"
      && typeof product.name === "string"
      && typeof product.unitPrice === "string"
      && typeof product.taxRate === "string"
      && typeof product.defaultQuantity === "string";
  });
}

const inputClassName = "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
const smallInputClassName = "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
