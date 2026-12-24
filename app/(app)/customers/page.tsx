import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { EmptyState } from "@/components/app/empty-state";
import { CustomerForm } from "@/components/customer-form";
import { deleteCustomer } from "@/lib/actions/customers";
import { db } from "@/lib/db";

type CustomersPageProps = {
  searchParams: Promise<{ error?: string; status?: string }>;
};

export default async function CustomersPage({ searchParams }: CustomersPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [customers, params] = await Promise.all([
    db.customer.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    searchParams,
  ]);

  const billStats = customers.length > 0
    ? await db.bill.groupBy({
      by: ["customerId"],
      where: { userId, customerId: { in: customers.map((customer) => customer.id) } },
      _count: { _all: true },
      _max: { createdAt: true },
    })
    : [];
  const statsByCustomer = new Map(billStats.map((stat) => [stat.customerId, { count: stat._count._all, lastBillAt: stat._max.createdAt }]));

  const customerValues = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    billCount: statsByCustomer.get(customer.id)?.count ?? 0,
    lastBillAt: statsByCustomer.get(customer.id)?.lastBillAt ?? null,
  }));

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Your customer book</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Customers</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">Save and reuse customer contact details when creating bills.</p>
        </div>
        <Link href="/bills/new" className="bill-secondary-button">
          Create a bill
        </Link>
      </div>

      {params.status && <StatusMessage status={params.status} />}
      {params.error === "not-found" && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">That customer is not available in your account.</p>}

      <div id="add-customer" className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Add a customer</h2>
        <CustomerForm />
      </div>

      <div className="mt-9 space-y-5">
        <h2 className="text-lg font-semibold">Your customers</h2>
        {customerValues.length === 0 ? (
          <EmptyState title="No customers yet" description="Save a customer’s name and phone to reuse them on bills." href="#add-customer" action="Add a customer" />
        ) : (
          customerValues.map((customer) => (
            <article key={customer.id} className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <CustomerForm customer={customer} />
              <dl className="mt-5 grid gap-3 border-t border-stone-100 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-stone-500">Bills</dt>
                  <dd className="mt-1 font-medium">{customer.billCount}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">Last bill</dt>
                  <dd className="mt-1 font-medium">{customer.lastBillAt ? customer.lastBillAt.toLocaleDateString("en-IN", { dateStyle: "medium" }) : "No bills yet"}</dd>
                </div>
              </dl>
              <div className="mt-4">
                <ConfirmDelete action={deleteCustomer} field="customerId" value={customer.id} item="customer" description="This removes the saved customer. Existing bills keep their saved customer details." />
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
    ? "Customer added."
    : status === "updated"
      ? "Customer updated."
      : status === "deleted"
        ? "Customer deleted."
        : null;

  if (!message) return null;
  return <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">{message}</p>;
}
