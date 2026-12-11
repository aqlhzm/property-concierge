"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Portrait as a "spatial scene": the person (cut-out layer) sits in front of the scene (the same photo with the
 * person removed), and the two layers move a little differently so the photo reads with depth.
 * - On load: the scene settles back while the person settles forward.
 * - Scroll: the scene drifts down slower than the page, the person rises and grows slightly.
 * - Mouse (desktop) or a slow ambient drift (touch): the layers shift in opposite directions.
 * At rest both layers line up exactly, so it looks like the original photo.
 * Transforms only, one rAF loop that sleeps once settled. Reduced motion: still photo, no movement.
 */

const BASE = 1.05; // both layers are scaled the same, so the scene never shows an edge when it moves
const INTRO_MS = 1600;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function SpatialPortrait({
  background,
  subject,
  alt,
  sizes,
  className = "",
}: {
  background: string;
  subject: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const bg = bgRef.current;
    const fg = fgRef.current;
    if (!root || !bg || !fg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const start = performance.now();
    // Pointer target and smoothed value, in -1..1
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;
    let raf = 0;
    let visible = true;

    const frame = (now: number) => {
      raf = 0;
      const intro = easeOut(Math.min(1, (now - start) / INTRO_MS));
      const rect = root.getBoundingClientRect();
      const scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));

      if (!finePointer) {
        // Slow ambient drift on touch screens (about 14 s per loop)
        const t = (now - start) / 14000;
        tx = Math.sin(t * Math.PI * 2) * 0.5;
        ty = Math.sin(t * Math.PI * 4) * 0.25;
      }
      px = lerp(px, tx, 0.06);
      py = lerp(py, ty, 0.06);

      const w = rect.width;
      const h = rect.height;
      // Scene: further away, moves against the pointer and lags the scroll
      const bgScale = BASE + (1 - intro) * 0.06 + scroll * 0.03;
      const bgX = -px * w * 0.01;
      const bgY = -py * h * 0.008 + scroll * h * 0.1;
      // Person: closer, follows the pointer and rises with the scroll
      const fgScale = BASE - (1 - intro) * 0.025 + scroll * 0.06;
      const fgX = px * w * 0.01;
      const fgY = py * h * 0.006 + (1 - intro) * h * 0.012 + scroll * h * 0.02;

      bg.style.transform = `translate3d(${bgX.toFixed(2)}px, ${bgY.toFixed(2)}px, 0) scale(${bgScale.toFixed(4)})`;
      fg.style.transform = `translate3d(${fgX.toFixed(2)}px, ${fgY.toFixed(2)}px, 0) scale(${fgScale.toFixed(4)})`;

      const moving = intro < 1 || !finePointer || Math.abs(px - tx) > 0.001 || Math.abs(py - ty) > 0.001;
      if (moving && visible) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(root);
    const onReduce = () => {
      if (!reduce.matches) return;
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      bg.style.transform = fg.style.transform = `scale(${BASE})`;
    };

    if (finePointer) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("scroll", wake, { passive: true });
    reduce.addEventListener("change", onReduce);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", wake);
      reduce.removeEventListener("change", onReduce);
    };
  }, []);

  const layer = "absolute inset-0 will-change-transform [transform:scale(1.05)] motion-reduce:[transform:none]";
  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden">
      <div ref={bgRef} aria-hidden className={layer}>
        <Image src={background} alt="" fill priority quality={85} sizes={sizes} className={className} />
      </div>
      <div ref={fgRef} className={layer}>
        <Image src={subject} alt={alt} fill priority quality={90} sizes={sizes} className={className} />
      </div>
    </div>
  );
}
