import { workspaceDestinations } from "@/lib/workspace-navigation";

export type NavigationIconName = (typeof workspaceDestinations)[number]["icon"] |
  "home" | "guide" | "shops" | "faq" | "login" | "signup" | "privacy" | "terms" | "logout";

export function NavigationIcon({ name }: { name: NavigationIconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "overview" && <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="14" y="3" width="7" height="8" rx="1.5" /><rect x="3" y="14" width="8" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>}
      {name === "templates" && <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 9h16M10 9v12" /></>}
      {name === "products" && <><path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" /></>}
      {name === "customers" && <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" /></>}
      {name === "bills" && <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h8M8 16h4" /></>}
      {name === "home" && <><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" /></>}
      {name === "guide" && <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h4" /></>}
      {name === "shops" && <><path d="M3 9l2-5h14l2 5M4 10v11h16V10M3 9c0 4 4 4 4 0 0 4 5 4 5 0 0 4 5 4 5 0 0 4 4 4 4 0M9 21v-7h6v7" /></>}
      {name === "faq" && <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.6 2.6 0 1 1 4.3 2c-1.3 1-1.8 1.5-1.8 3M12 17h.01" /></>}
      {name === "login" && <><path d="M13 4h6v16h-6M4 12h11m-4-4 4 4-4 4" /></>}
      {name === "signup" && <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 10-4M18 12v8m-4-4h8" /></>}
      {name === "privacy" && <><path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6zM9 12l2 2 4-4" /></>}
      {name === "terms" && <><path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h7" /></>}
      {name === "logout" && <><path d="M11 4H5v16h6M9 12h11m-4-4 4 4-4 4" /></>}
    </svg>
  );
}

