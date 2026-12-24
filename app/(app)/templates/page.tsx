import type { ReactNode } from "react";
import type { Template } from "@/generated/prisma/client";
import Link from "next/link";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { EmptyState } from "@/components/app/empty-state";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { createTemplate, deleteTemplate, updateTemplate } from "@/lib/actions/templates";
import { db } from "@/lib/db";

const layoutOptions = [
  { value: "THERMAL_58", label: "58mm thermal" },
  { value: "THERMAL_80", label: "80mm thermal" },
  { value: "A4", label: "A4" },
] as const;

type TemplatesPageProps = {
  searchParams: Promise<{ error?: string; status?: string }>;
};

export default async function TemplatesPage({ searchParams }: TemplatesPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [templates, params] = await Promise.all([
    db.template.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    searchParams,
  ]);

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Your shop identity</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Bill templates</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">
        Save your shop details and choose a print layout. Each template is only visible to your account.
      </p>

      {params.status && <StatusMessage status={params.status} />}
      {params.error && <ErrorMessage error={params.error} />}

      <div id="create-template" className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Create a template</h2>
        <p className="mt-1 text-sm text-stone-500">Start with the details you want printed on your bills.</p>
        <form action={createTemplate} className="mt-5">
          <TemplateFields />
          <button type="submit" className="mt-5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
            Save template
          </button>
        </form>
      </div>

      <div className="mt-9 space-y-5">
        <h2 className="text-lg font-semibold">Your templates</h2>
        {templates.length === 0 ? (
          <EmptyState title="No templates yet" description="Save your shop details and print size to make your first template." href="#create-template" action="Create a template" />
        ) : (
          templates.map((template) => (
            <article key={template.id} className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{template.name}</h3>
                  <p className="mt-1 text-xs text-stone-500">
                    {layoutOptions.find((layout) => layout.value === template.layout)?.label ?? template.layout}
                    {template.isDefault ? " · Default template" : ""}
                  </p>
                </div>
              </div>
              <form action={updateTemplate}>
                <input type="hidden" name="templateId" value={template.id} />
                <TemplateFields template={template} />
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                    Save changes
                  </button>
                </div>
              </form>
              <div className="mt-3">
                <ConfirmDelete action={deleteTemplate} field="templateId" value={template.id} item="template" description="This removes the template. Templates used by saved bills cannot be deleted." />
              </div>
            </article>
          ))
        )}
      </div>

      <Link href="/dashboard" className="mt-7 inline-block text-sm font-semibold text-emerald-800 hover:underline">← Back to dashboard</Link>
    </section>
  );
}

function TemplateFields({ template }: { template?: Template }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Template name">
        <input name="name" required maxLength={100} defaultValue={template?.name ?? "My shop template"} className={inputClassName} />
      </Field>
      <Field label="Shop name">
        <input name="shopName" required maxLength={191} defaultValue={template?.shopName ?? ""} className={inputClassName} />
      </Field>
      <Field label="Shop phone (optional)">
        <input name="phone" maxLength={30} defaultValue={template?.phone ?? ""} className={inputClassName} />
      </Field>
      <Field label="GSTIN (optional)">
        <input name="gstin" maxLength={15} defaultValue={template?.gstin ?? ""} className={inputClassName} />
      </Field>
      <Field label="Print layout">
        <select name="layout" defaultValue={template?.layout ?? "THERMAL_80"} className={inputClassName}>
          {layoutOptions.map((layout) => <option key={layout.value} value={layout.value}>{layout.label}</option>)}
        </select>
      </Field>
      <Field label="Footer text">
        <input name="footerText" maxLength={255} defaultValue={template?.footerText ?? "Thank you for your business"} className={inputClassName} />
      </Field>
      <Field label="Shop address" className="sm:col-span-2">
        <textarea name="address" required maxLength={500} rows={3} defaultValue={template?.address ?? ""} className={inputClassName} />
      </Field>
    </div>
  );
}

const inputClassName = "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block text-sm font-medium text-stone-700 ${className}`}>
      {label}
      {children}
    </label>
  );
}

function StatusMessage({ status }: { status: string }) {
  const message = status === "created"
    ? "Template created."
    : status === "updated"
      ? "Template updated."
      : status === "deleted"
        ? "Template deleted."
        : null;

  if (!message) return null;
  return <p role="status" className="mt-5 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">{message}</p>;
}

function ErrorMessage({ error }: { error: string }) {
  const message = error === "invalid"
    ? "Please check the template details and try again."
    : error === "not-found"
      ? "That template is not available in your account."
      : error === "in-use"
        ? "This template is used by a saved bill, so it cannot be deleted."
      : null;

  if (!message) return null;
  return <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">{message}</p>;
}
