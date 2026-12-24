import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardSkeleton } from "@/components/app/dashboard-skeleton";
import { OnboardingChecklist } from "@/components/app/onboarding-checklist";
import { getDashboardStats } from "@/lib/dashboard-stats";

export default function DashboardPage() {
  return (
    <section className="dashboard-workspace">
      <header className="dashboard-header">
        <p className="dashboard-kicker">Your workspace</p>
        <h1 className="bill-title">Dashboard</h1>
        <p className="bill-muted">Your shop’s sales and bill activity in India time.</p>
      </header>
      <Suspense fallback={null}>
        <DashboardOnboarding />
      </Suspense>
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardFigures />
      </Suspense>
    </section>
  );
}

async function DashboardOnboarding() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <OnboardingChecklist userId={session.user.id} />;
}

async function DashboardFigures() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const stats = await getDashboardStats(userId, new Date());

  if (stats.nextStep) return null;

  return (
    <div className="dashboard-figures">
      <section className="dashboard-panel">
        <h2 className="bill-section-title">Recorded sales</h2>
        <p className="bill-muted">Totals for bills currently marked paid, by bill date.</p>
        <div className="dashboard-sales-grid">
          <div className="dashboard-sale"><p>Today</p><strong>₹{stats.today.paidTotal}</strong></div>
          <div className="dashboard-sale"><p>This month</p><strong>₹{stats.month.paidTotal}</strong></div>
        </div>
      </section>
      <section className="dashboard-panel">
        <h2 className="bill-section-title">Bills created</h2>
        <dl className="dashboard-metrics">
          <div><dt>Today</dt><dd>{stats.today.count}</dd></div>
          <div><dt>This month</dt><dd>{stats.month.count}</dd></div>
        </dl>
      </section>
      <section className="dashboard-panel">
        <h2 className="bill-section-title">Customers</h2>
        <dl className="dashboard-metrics">
          <div><dt>New in the last 30 days</dt><dd>{stats.newCustomers}</dd></div>
          <div><dt>Repeat · 2+ bills</dt><dd>{stats.repeatCustomers}</dd></div>
          <div><dt>Potential · 1 bill</dt><dd>{stats.potentialCustomers}</dd></div>
        </dl>
      </section>
      <section className="dashboard-panel">
        <h2 className="bill-section-title">Top products this month</h2>
        {stats.topProducts.length === 0 ? <p className="bill-muted">No products on bills this month yet.</p> : (
          <ol className="dashboard-products">
            {stats.topProducts.map((product) => (
              <li key={product.name}><span>{product.name}</span><strong>{product.quantity} {product.quantity === "1" ? "unit" : "units"}</strong></li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
