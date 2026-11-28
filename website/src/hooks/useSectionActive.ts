"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Returns true only while the observed element is intersecting the viewport
 * AND the browser tab is visible. Used to pause off-screen timers, intervals,
 * and continuous CSS animations for zero wasted CPU/GPU work.
 */
export function useSectionActive(
  ref: RefObject<Element | null>,
  rootMargin = "80px 0px",
): boolean {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return inView && tabVisible;
}
