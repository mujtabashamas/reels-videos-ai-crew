"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Tag = "div" | "h1" | "h2" | "h3" | "p" | "li" | "section";

/** Scroll reveal, ported from the Groundcrew site. Visible without JS; only below-the-fold items are hidden, then revealed on scroll. */
export default function Reveal({ children, className = "", as = "div", delay = 0 }: { children: ReactNode; className?: string; as?: Tag; delay?: number }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) return;
    el.classList.add("rv-pre");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { el.classList.add("rv-in"); io.disconnect(); }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const T = as;
  const style = delay ? ({ "--d": `${delay}s` } as CSSProperties) : undefined;
  return <T ref={ref as never} className={className} style={style}>{children}</T>;
}
