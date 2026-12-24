import Link from "next/link";
import { getOnboarding } from "@/lib/onboarding";

export async function OnboardingChecklist({ userId }: { userId: string }) {
  const progress = await getOnboarding(userId);
  if (!progress) return null;

  const steps = [
    { label: "Add a product", done: progress.hasProduct, href: "/products" },
    { label: "Make a bill", done: progress.hasBill, href: "/bills/new" },
    { label: "Mark the bill paid", done: progress.hasMarkedPaid, href: "/bills?status=unpaid" },
    { label: "Print a test bill", done: false, href: "/bills?status=paid" },
  ];
  const nextStep = steps.find((step) => !step.done);
  const completed = steps.filter((step) => step.done).length;

  return (
    <section className="onboarding-panel" aria-labelledby="onboarding-title">
      <div className="onboarding-heading">
        <div>
          <p className="dashboard-kicker">Getting started</p>
          <h2 id="onboarding-title" className="bill-section-title">Set up your first bill</h2>
        </div>
        <span className="onboarding-count">{completed} of {steps.length} done</span>
      </div>
      <ol className="onboarding-steps">
        {steps.map((step, index) => (
          <li key={step.label} className={step.done ? "onboarding-done" : undefined}>
            <span className="onboarding-number" aria-hidden="true">{step.done ? "✓" : index + 1}</span>
            <span>{step.label}<span className="sr-only">{step.done ? " completed" : " pending"}</span></span>
          </li>
        ))}
      </ol>
      <p className="bill-muted">Printing is counted when you request the browser’s print dialog. BillEasy cannot confirm the printer finished.</p>
      {nextStep && <Link href={nextStep.href} className="bill-button onboarding-action">Continue · {nextStep.label}</Link>}
    </section>
  );
}
