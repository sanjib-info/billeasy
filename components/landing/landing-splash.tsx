"use client";

import { useEffect, useRef } from "react";
import { LoaderMark } from "@/components/brand-loader";

export function LandingSplash() {
  const splash = useRef<HTMLDivElement>(null);
  const shouldShow = useRef<boolean | null>(null);

  useEffect(() => {
    const element = splash.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (shouldShow.current === null) {
      try {
        shouldShow.current = !window.sessionStorage.getItem("billeasy-landing-seen");
        if (shouldShow.current) window.sessionStorage.setItem("billeasy-landing-seen", "1");
      } catch {
        shouldShow.current = false;
      }
    }

    if (!shouldShow.current) return;
    element.hidden = false;
    const timer = window.setTimeout(() => { element.hidden = true; }, 800);
    return () => {
      window.clearTimeout(timer);
      element.hidden = true;
    };
  }, []);

  return (
    <div ref={splash} className="landing-splash" hidden aria-hidden="true">
      <LoaderMark />
      <span>BillEasy</span>
    </div>
  );
}
