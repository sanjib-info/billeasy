import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { BillComposer, type BillCustomerOption, type BillProductOption, type BillTemplateOption } from "@/components/bill-composer";
import { EmptyState } from "@/components/app/empty-state";
import { db } from "@/lib/db";

type NewBillPageProps = {
  searchParams: Promise<{ status?: string; number?: string }>;
};

export default async function NewBillPage({ searchParams }: NewBillPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [templates, products, customers, params] = await Promise.all([
    db.template.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
      select: { id: true, name: true, shopName: true, isDefault: true },
    }),
    db.product.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, unitPrice: true, taxRate: true, defaultQuantity: true },
    }),
    db.customer.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, phone: true },
    }),
    searchParams,
  ]);

  const productOptions: BillProductOption[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    unitPrice: product.unitPrice.toFixed(2),
    taxRate: product.taxRate.toFixed(2),
    defaultQuantity: product.defaultQuantity.toFixed(3),
  }));
  const customerOptions: BillCustomerOption[] = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
  }));
  const templateOptions: BillTemplateOption[] = templates.map((template) => ({
    id: template.id,
    name: template.name,
    shopName: template.shopName,
    isDefault: template.isDefault,
  }));

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">New sale</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Create a bill</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">Add items, choose a customer, and save the bill. BillEasy records the sale; it does not process payments.</p>
        </div>
        <Link href="/bills" className="text-sm font-semibold text-emerald-800 hover:underline">View bills</Link>
      </div>

      {templateOptions.length === 0 ? (
        <EmptyState title="Create a bill template first" description="A template supplies the shop name and address saved on each bill." href="/templates" action="Set up a template" />
      ) : (
        <>
          {productOptions.length === 0 && <EmptyState title="No products in your catalog" description="Add a product to start a bill. Products cached on this device may still be available during a short connection drop." href="/products" action="Add a product" />}
          <BillComposer
            userId={userId}
            products={productOptions}
            customers={customerOptions}
            templates={templateOptions}
            createdBillNumber={params.status === "created" ? params.number : undefined}
          />
        </>
      )}
    </section>
  );
}
