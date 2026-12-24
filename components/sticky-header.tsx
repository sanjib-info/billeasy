"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StickyHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = header.current;
    if (!element) return;

    let directionY = window.scrollY;
    let frame = 0;

    function updateHeader() {
      frame = 0;
      if (!element) return;

      const y = Math.max(0, window.scrollY);
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? Math.min(1, y / scrollableHeight) : 0;
      element.style.setProperty("--scroll-progress", String(progress));
      element.toggleAttribute("data-scrolled", y > 0);

      if (y === 0) {
        delete element.dataset.scrollDirection;
        directionY = 0;
      } else if (Math.abs(y - directionY) >= 6) {
        const direction = y > directionY ? "down" : "up";
        if (element.dataset.scrollDirection !== direction) {
          element.dataset.scrollDirection = direction;
        }
        directionY = y;
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    }

    updateHeader();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <header ref={header} className="site-header">{children}</header>;
}
