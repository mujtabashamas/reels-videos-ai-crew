"use client";

import { useEffect, useRef } from "react";

/** Ring that trails the pointer and swells over links and buttons (ported from Groundcrew). Mouse only. */
export default function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    let tx = -100, ty = -100, x = -100, y = -100, raf = 0, hot = false;
    const tick = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${hot ? 1.8 : 1})`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      hot = Boolean((e.target as HTMLElement | null)?.closest("a,button,summary,input,label,[data-hot]"));
      el.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.style.opacity = "0"; };
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", leave); };
  }, []);
  return <div ref={ref} aria-hidden="true" className="ring" />;
}
