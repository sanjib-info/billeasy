export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" role="status" aria-label="Loading dashboard figures">
      <span className="sr-only">Loading dashboard figures…</span>
      <div className="dashboard-skeleton-grid" aria-hidden="true">
        <div /><div /><div /><div />
      </div>
    </div>
  );
}
