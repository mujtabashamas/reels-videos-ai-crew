"use client";

import { useEffect, useRef } from "react";

/** A looping muted sample reel that only plays while on screen. Static first frame for reduced motion. */
export default function Clip({ src, className = "", eager = false }: { src: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src={src} muted loop playsInline preload={eager ? "auto" : "metadata"} aria-hidden="true" />;
}
