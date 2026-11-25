"use client";

import { useEffect, useRef } from "react";

/** Text that lights up word by word as it scrolls through the viewport (ported from Groundcrew). Fully lit with reduced motion. */
export default function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.88, end = vh * 0.4;
      const p = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height)));
      const n = spans.length;
      spans.forEach((s, i) => {
        const a = i / n, b = Math.min((i + 2) / n, 1);
        s.style.opacity = String(0.16 + 0.84 * Math.min(1, Math.max(0, (p - a) / Math.max(0.0001, b - a))));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => <span key={`${w}-${i}`} data-w>{w}{" "}</span>)}
    </p>
  );
}
