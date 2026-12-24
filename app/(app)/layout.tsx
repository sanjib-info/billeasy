import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { WorkspaceNavigation, WorkspaceNavigationFallback } from "@/components/app/workspace-navigation";

export default function AppLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={<main className="workspace-loading" role="status">Loading your workspace…</main>}>
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}

async function AuthenticatedWorkspace({ children }: Readonly<{ children: ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="workspace-shell">
      <aside className="workspace-sidebar">
        <p className="workspace-label">Your workspace</p>
        <Suspense fallback={<WorkspaceNavigationFallback />}>
          <WorkspaceNavigation />
        </Suspense>
      </aside>
      <div className="workspace-content">{children}</div>
    </main>
  );
}
