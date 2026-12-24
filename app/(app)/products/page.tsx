import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { EmptyState } from "@/components/app/empty-state";
import { ProductForm, type ProductFormValues } from "@/components/product-form";
import { deleteProduct } from "@/lib/actions/products";
import { db } from "@/lib/db";

type ProductsPageProps = {
  searchParams: Promise<{ error?: string; status?: string }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [products, params] = await Promise.all([
    db.product.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    searchParams,
  ]);

  const productValues: ProductFormValues[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    unitPrice: product.unitPrice.toFixed(2),
    taxRate: product.taxRate.toFixed(2),
    defaultQuantity: product.defaultQuantity.toFixed(3),
  }));

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Your catalog</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Products</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">
        Save product names and exact decimal prices for quick entry when creating bills.
      </p>

      {params.status && <StatusMessage status={params.status} />}
      {params.error === "not-found" && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">That product is not available in your account.</p>}

      <div id="add-product" className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Add a product</h2>
        <ProductForm />
      </div>

      <div className="mt-9 space-y-5">
        <h2 className="text-lg font-semibold">Your products</h2>
        {productValues.length === 0 ? (
          <EmptyState title="No products yet" description="Add a name and price to start your catalog." href="#add-product" action="Add a product" />
        ) : (
          productValues.map((product) => (
            <article key={product.id} className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="mt-1 text-sm text-stone-500">
                    Unit price ₹{product.unitPrice} · Tax rate {product.taxRate}% · Default quantity {product.defaultQuantity}
                  </p>
                </div>
              </div>
              <ProductForm product={product} />
              <div className="mt-3">
                <ConfirmDelete action={deleteProduct} field="productId" value={product.id} item="product" description="This removes the product from your catalog. Saved bills keep their original item details." />
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function StatusMessage({ status }: { status: string }) {
  const message = status === "created"
    ? "Product added."
    : status === "updated"
      ? "Product updated."
      : status === "deleted"
        ? "Product deleted."
        : null;

  if (!message) return null;
  return <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">{message}</p>;
}
