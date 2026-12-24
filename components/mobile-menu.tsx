"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { NavigationIcon, type NavigationIconName } from "@/components/navigation-icon";
import { workspaceDestinations } from "@/lib/workspace-navigation";

const exploreLinks: { href: string; label: string; icon: NavigationIconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/#how-it-works", label: "How it works", icon: "guide" },
  { href: "/#who-its-for", label: "Who it’s for", icon: "shops" },
  { href: "/#faq", label: "FAQ", icon: "faq" },
];

function MenuLink({ href, label, icon, current, onNavigate }: {
  href: string;
  label: string;
  icon: NavigationIconName;
  current?: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link href={href} className="mobile-menu-link" onClick={onNavigate} aria-current={current ? "page" : undefined}>
      <NavigationIcon name={icon} />
      <span>{label}</span>
    </Link>
  );
}

export function MobileMenu() {
  const pathname = usePathname() ?? "/";
  const { data: session, status } = useSession();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = openPath === pathname;
  const inWorkspace = /^\/(dashboard|templates|products|customers|bills)(\/|$)/.test(pathname);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpenPath(null);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
        trigger.current?.focus();
      }
    }
    const desktop = window.matchMedia("(min-width: 48rem)");
    function handleResize() {
      if (desktop.matches) setOpenPath(null);
    }
    function handleHistory() {
      setOpenPath(null);
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("popstate", handleHistory);
    desktop.addEventListener("change", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("popstate", handleHistory);
      desktop.removeEventListener("change", handleResize);
    };
  }, [open]);

  function closeMenu() {
    setOpenPath(null);
  }

  return (
    <div className="mobile-menu" ref={container}>
      <button
        ref={trigger}
        type="button"
        className="mobile-menu-trigger"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpenPath(open ? null : pathname)}
      >
        <span aria-hidden="true"><span /><span /></span>
      </button>
      <nav id="mobile-navigation" className="mobile-menu-panel" aria-label="Mobile navigation" hidden={!open}>
        {(session?.user || inWorkspace) && (
          <div className="mobile-menu-group">
            <p>Your workspace</p>
            {workspaceDestinations.map((item) => (
              <MenuLink key={item.href} href={item.href} icon={item.icon}
                label={item.href === "/dashboard" ? "Dashboard" : item.label}
                current={pathname === item.href || pathname.startsWith(item.href + "/")}
                onNavigate={closeMenu} />
            ))}
          </div>
        )}
        <div className="mobile-menu-group">
          <p>Explore BillEasy</p>
          {exploreLinks.map((item) => (
            <MenuLink key={item.href} {...item} current={pathname === item.href} onNavigate={closeMenu} />
          ))}
        </div>
        <div className="mobile-menu-group mobile-menu-legal">
          <MenuLink href="/privacy" label="Privacy" icon="privacy" onNavigate={closeMenu} />
          <MenuLink href="/terms" label="Terms" icon="terms" onNavigate={closeMenu} />
          {session?.user ? (
            <button type="button" className="mobile-menu-link" onClick={() => { closeMenu(); void signOut({ redirectTo: "/" }); }}>
              <NavigationIcon name="logout" /><span>Sign out</span>
            </button>
          ) : status === "loading" ? (
            <span className="mobile-menu-loading">Loading account…</span>
          ) : (
            <>
              <MenuLink href="/login" label="Sign in" icon="login" onNavigate={closeMenu} />
              <MenuLink href="/signup" label="Create account" icon="signup" onNavigate={closeMenu} />
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
