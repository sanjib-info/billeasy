"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef } from "react";

export function SessionStatus() {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const refreshAfterLogin = useRef(false);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      refreshAfterLogin.current = previousPath.current === "/login" || previousPath.current === "/signup";
      previousPath.current = pathname;
    }
    if (refreshAfterLogin.current && status !== "loading") {
      refreshAfterLogin.current = false;
      void update();
    }
  }, [pathname, status, update]);

  if (status === "loading") {
    return <span className="account-name">Loading account…</span>;
  }

  if (session?.user) {
    const inWorkspace = /^\/(dashboard|templates|products|customers|bills)(\/|$)/.test(pathname ?? "");
    return (
      <div className="account-status">
        {inWorkspace ? (
          <span className="account-name">{session.user.name}</span>
        ) : (
          <Link href="/dashboard" className="account-dashboard-link">Dashboard <span aria-hidden="true">→</span></Link>
        )}
        <button onClick={() => signOut({ redirectTo: "/" })} className="account-link">Sign out</button>
      </div>
    );
  }

  return <Link href="/login" className="account-link">Sign in</Link>;
}
