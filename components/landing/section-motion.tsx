"use client";

import { useEffect } from "react";

export function SectionMotion() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!("IntersectionObserver" in window)) return;

    const elements = Array.from(document.querySelectorAll(".landing-page [data-reveal]"));
    const initiallyVisible = new Set<Element>();
    let direction: "up" | "down" = "down";
    let lastY = window.scrollY;
    let enterObserver: IntersectionObserver | undefined;
    let exitObserver: IntersectionObserver | undefined;

    function trackDirection() {
      const y = window.scrollY;
      if (y !== lastY) direction = y < lastY ? "up" : "down";
      lastY = y;
    }

    function stop() {
      enterObserver?.disconnect();
      exitObserver?.disconnect();
      window.removeEventListener("scroll", trackDirection);
      elements.forEach((element) => element.classList.remove("is-revealed", "reveal-from-above"));
      initiallyVisible.clear();
    }

    function start() {
      if (preference.matches) return;

      lastY = window.scrollY;
      for (const element of elements) {
        const bounds = element.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) initiallyVisible.add(element);
      }
      enterObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.15 ||
            initiallyVisible.has(entry.target) ||
            entry.target.classList.contains("is-revealed")) continue;
          entry.target.classList.toggle("reveal-from-above", direction === "up");
          entry.target.classList.add("is-revealed");
        }
      }, { threshold: 0.15 });

      // Reset only after an element has left the viewport, allowing it to replay.
      exitObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            initiallyVisible.delete(entry.target);
            entry.target.classList.remove("is-revealed", "reveal-from-above");
          }
        }
      }, { rootMargin: "48px 0px" });

      window.addEventListener("scroll", trackDirection, { passive: true });
      elements.forEach((element) => {
        enterObserver?.observe(element);
        exitObserver?.observe(element);
      });
    }

    function handlePreferenceChange() {
      stop();
      start();
    }

    start();
    preference.addEventListener("change", handlePreferenceChange);
    return () => {
      stop();
      preference.removeEventListener("change", handlePreferenceChange);
    };
  }, []);

  return null;
}
