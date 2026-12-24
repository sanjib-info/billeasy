import { DashboardSkeleton } from "@/components/app/dashboard-skeleton";

export default function LoadingDashboard() {
  return (
    <section className="dashboard-workspace">
      <header className="dashboard-header">
        <p className="dashboard-kicker">Your workspace</p>
        <h1 className="bill-title">Dashboard</h1>
      </header>
      <DashboardSkeleton />
    </section>
  );
}
