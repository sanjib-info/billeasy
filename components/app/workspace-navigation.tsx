"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NavigationIcon } from "@/components/navigation-icon";
import { workspaceDestinations } from "@/lib/workspace-navigation";


function NavigationLinks({ pathname }: { pathname?: string | null }) {
  return (
    <nav aria-label="Workspace navigation" className="workspace-nav">
      {workspaceDestinations.map((item) => {
        const active = pathname === item.href || pathname?.startsWith(item.href + "/");
        return (
          <Link key={item.href} href={item.href} className="workspace-nav-link" aria-current={active ? "page" : undefined}>
            <NavigationIcon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceNavigation() {
  const pathname = usePathname();
  return <NavigationLinks pathname={pathname} />;
}

export function WorkspaceNavigationFallback() {
  return <NavigationLinks />;
}
