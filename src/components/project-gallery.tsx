"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import type { GalleryProject } from "@/data/types";
import { lp, type Lang } from "@/i18n/config";
import { dict } from "@/i18n/dict";
import { sqftRange } from "@/lib/format";
import { cardImage, cardMorphName, ImageBadge, PriceLine } from "./project-card";

/**
 * Homepage gallery of featured developments: one large card in focus, its neighbours peeking behind it.
 *
 * Movement is the browser's own horizontal scroll with scroll-snap, so it follows the finger exactly.
 * On every scroll frame each card gets a transform (scale, a slight drop, a tuck towards the centre) from
 * its distance to the middle of the viewport; nothing animates on a timer and nothing changes layout.
 * Card positions are measured once per resize, so a scroll frame only reads scrollLeft.
 */
export function ProjectGallery({ projects, lang = "en" }: { projects: GalleryProject[]; lang?: Lang }) {
  const t = dict(lang);
  const g = t.home.gallery;
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const detailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const layout = useRef({ centers: [] as number[], width: 1, details: [] as number[], view: 1, wide: false, still: false });
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const count = projects.length;

  const paint = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { centers, width, details, view, wide, still } = layout.current;
    const mid = track.scrollLeft + view / 2;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < centers.length; i++) {
      const slide = slideRefs.current[i];
      if (!slide) continue;
      const d = (centers[i] - mid) / width; // 0 in the middle, ±1 one card away
      const ad = Math.min(Math.abs(d), 1);
      const dir = Math.sign(d);
      if (Math.abs(d) < best) {
        best = Math.abs(d);
        nearest = i;
      }
      const scale = 1 - (wide ? 0.12 : 0.08) * ad;
      // Keep the inner edge where it was (so the peek stays visible), then tuck in a little on wider screens
      const tuck = (width * (1 - scale)) / 2 + (wide ? width * 0.1 : 0) * ad;
      // 2D only: a 3D transform (perspective, rotateY) on an ancestor switches off the glass panel's backdrop blur.
      // Depth comes from scale, a slight drop and the tuck behind the active card instead.
      const drop = still ? 0 : (wide ? 18 : 10) * ad;
      slide.style.transform = `translate(${(-dir * tuck).toFixed(2)}px,${drop.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      slide.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      const shade = shadeRefs.current[i];
      if (shade) shade.style.opacity = (0.42 * ad).toFixed(3);
      // Neighbours show identity only: the details fade, and the glass panel slides down to just the name
      const fade = Math.min(ad * 1.6, 1);
      const detail = detailRefs.current[i];
      if (detail) detail.style.opacity = (1 - fade).toFixed(3);
      const panel = panelRefs.current[i];
      if (panel) panel.style.transform = `translateY(${((details[i] ?? 0) * fade).toFixed(1)}px)`;
    }
    if (nearest !== activeRef.current) {
      activeRef.current = nearest;
      setActive(nearest);
    }
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = slideRefs.current;
    layout.current = {
      centers: slides.map((s) => (s ? s.offsetLeft + s.offsetWidth / 2 : 0)),
      width: slides[0]?.offsetWidth || 1,
      details: detailRefs.current.map((d) => (d ? d.offsetHeight : 0)),
      view: track.clientWidth,
      wide: window.matchMedia("(min-width: 768px)").matches,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
    paint();
  }, [paint]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          paint();
        });
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => {
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure, paint]);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    const { centers, view, still } = layout.current;
    if (!track || centers[i] === undefined) return;
    track.scrollTo({ left: centers[i] - view / 2, behavior: still ? "auto" : "smooth" });
  }, []);

  // Mouse: drag the row like a phone (touch and trackpads already scroll natively)
  const drag = useRef({ on: false, x: 0, left: 0, moved: 0, lastX: 0, lastT: 0, v: 0 });
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    drag.current = { on: true, x: e.clientX, left: track.scrollLeft, moved: 0, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.on || !track) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) {
      track.setPointerCapture(e.pointerId);
      track.classList.add("is-dragging");
    }
    d.moved = Math.max(d.moved, Math.abs(dx));
    const dt = Math.max(e.timeStamp - d.lastT, 1);
    d.v = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    track.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.on || !track) return;
    d.on = false;
    if (!d.moved) return;
    track.classList.remove("is-dragging");
    // Settle on the nearest card, nudged one along by a quick flick
    const flick = Math.abs(d.v) > 0.5 ? -Math.sign(d.v) : 0;
    const target = Math.max(0, Math.min(count - 1, activeRef.current + (flick && Math.abs(track.scrollLeft - d.left) < layout.current.width / 2 ? flick : 0)));
    goTo(target);
  };
  // A drag is not a click
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved > 6) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = 0;
    }
  };

  if (count === 0) return null;

  return (
    <div className="pg" role="region" aria-roledescription="carousel" aria-label={g.label}>
      <div
        ref={trackRef}
        className="pg-track scroll-row"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {projects.map((p, i) => {
          const img = cardImage(p);
          return (
            <div
              key={p.slug}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="pg-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={g.slide(i + 1, count)}
            >
              <Link
                href={lp(lang, `/projects/${p.slug}`)}
                className="pg-card group"
                aria-label={`${p.name} ${p.productName}, ${p.township}, ${p.location}`}
                onFocus={() => goTo(i)}
                draggable={false}
              >
                <ViewTransition name={cardMorphName(p)} share="morph" default="none">
                  <div className="absolute inset-0">
                    <Image
                      src={img.url}
                      alt={`${p.name} ${p.productName}: ${img.caption}`}
                      fill
                      quality={85}
                      sizes="(min-width: 1024px) 520px, (min-width: 768px) 460px, (min-width: 640px) 420px, 76vw"
                      priority={i === 0}
                      draggable={false}
                      className="object-cover transition-transform duration-[900ms] ease-apple group-hover:scale-[1.04]"
                    />
                  </div>
                </ViewTransition>
                {/* Light top scrim for the badge; the glass panel carries legibility at the bottom */}
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.32),transparent_26%,transparent_55%,rgba(6,12,9,0.5))]" />
                <span
                  aria-hidden
                  ref={(el) => {
                    shadeRefs.current[i] = el;
                  }}
                  className="pg-shade"
                />

                <span className="absolute top-3.5 left-3.5">
                  <ImageBadge label={img.label} lang={lang} />
                </span>
                <span
                  aria-hidden
                  className="glass-photo absolute top-3 right-3 grid size-9 place-items-center rounded-full text-white transition-[transform,background-color] duration-300 ease-spring group-hover:rotate-45 group-hover:bg-[rgba(70,170,130,0.55)] sm:size-10"
                >
                  <ArrowUpRight size={17} />
                </span>

                <div
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="pg-glass"
                >
                  <p className="truncate text-[10.5px] font-medium tracking-[0.14em] text-white/70 uppercase sm:text-[11px]">
                    {p.township} · {p.location}
                  </p>
                  <h3 className="mt-0.5 font-display text-[23px] leading-tight text-white sm:text-[27px]">{p.name}</h3>
                  <p className="text-[13.5px] font-medium sm:text-[14px]" style={{ color: p.theme.accent }}>
                    {p.productName}
                  </p>

                  <div
                    ref={(el) => {
                      detailRefs.current[i] = el;
                    }}
                    className="pg-detail"
                  >
                    <p className="line-clamp-2 pt-2.5 sm:line-clamp-3 text-[13.5px] leading-snug text-white/85 sm:text-[14.5px]">{p.lifestyle ?? p.tagline}</p>
                    <p className="tabular pt-3 text-[12.5px] text-white/70 sm:text-[13px]">
                      {p.bedrooms} {t.card.bed} · {p.bathrooms} {t.card.bath} · {p.lotSize}
                    </p>
                    <p className="tabular text-[12.5px] text-white/70 sm:text-[13px]">
                      {lang === "ms" ? `${t.card.builtUp} ${sqftRange(p.builtUpMin, p.builtUpMax, lang)}` : `${sqftRange(p.builtUpMin, p.builtUpMax)} ${t.card.builtUpSuffix}`}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
                      <div className="min-w-0">
                        <p className="text-[11.5px] text-white/55">{p.showPrice ? p.priceRangeLabel : t.card.availability}</p>
                        <PriceLine project={p} lang={lang} className="text-[15.5px] font-medium text-white sm:text-[17px]" />
                      </div>
                      <span className="shrink-0 text-[13px] font-medium text-emerald-text">{t.footer.explore} →</span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mx-auto mt-1 flex max-w-6xl items-center justify-center gap-3 px-5 sm:mt-2 sm:justify-between sm:px-8">
          <div className="flex items-center gap-1.5">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => goTo(i)}
                aria-label={g.goTo(`${p.name} ${p.productName}`)}
                aria-current={i === active ? "true" : undefined}
                className="grid h-7 place-items-center px-0.5"
              >
                <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-apple ${i === active ? "w-5 bg-emerald-text" : "w-1.5 bg-white/25"}`} />
              </button>
            ))}
            <span className="tabular ml-2 text-[12px] text-subtle" aria-live="polite">
              {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button type="button" onClick={() => goTo(Math.max(0, active - 1))} disabled={active === 0} aria-label={g.prev} className="pg-nav">
              <ChevronLeft aria-hidden size={18} />
            </button>
            <button type="button" onClick={() => goTo(Math.min(count - 1, active + 1))} disabled={active === count - 1} aria-label={g.next} className="pg-nav">
              <ChevronRight aria-hidden size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
