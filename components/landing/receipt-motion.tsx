import type { ReactNode } from "react";

export function ReceiptMotion({ children }: { children: ReactNode }) {
  return <div className="hero-receipt">{children}</div>;
}
