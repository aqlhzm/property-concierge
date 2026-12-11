"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Rotate3d, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryImage, GallerySet, VirtualTour } from "@/data/types";
import type { Lang } from "@/i18n/config";
import { dict } from "@/i18n/dict";
import { ImageBadge } from "./project-card";
import { WhatsAppIcon } from "./whatsapp-icon";

const SETS: GallerySet[] = ["exterior", "interior", "facilities"];

/**
 * Project page gallery: exterior, interior and facilities tabs on a frosted glass switch.
 * Phones get a swipe shelf that peeks the next photo; wider screens a grid. Any photo opens full screen.
 * The interior tab leads with the developer's own virtual tours (linked, never copied); a project with
 * no interior material shows an invitation to visit the show unit instead of an empty tab.
 */
export function ProjectPhotos({
  images,
  tours = [],
  lang = "en",
  viewingHref,
}: {
  images: GalleryImage[];
  tours?: VirtualTour[];
  lang?: Lang;
  viewingHref: string;
}) {
  const d = dict(lang);
  const tx = d.project;
  const bySet = (s: GallerySet) => images.filter((g) => (g.set ?? "exterior") === s);
  // Interior always shows: if there is nothing to show, it carries the show unit invitation
  const sets = SETS.filter((s) => s === "interior" || bySet(s).length > 0);
  const [active, setActive] = useState<GallerySet>(sets[0]);
  const shown = bySet(active);
  const [open, setOpen] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const count = (s: GallerySet) => bySet(s).length + (s === "interior" ? tours.length : 0);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + sets.length) % sets.length;
    setActive(sets[next]);
    tabRefs.current[next]?.focus();
  };

  const hasIllustration = shown.some((g) => g.label === "Illustration");
  // Wide screens: a large lead photo only when the rest fill whole rows of three; 2 or 4 photos sit two across
  const n = shown.length;
  const feature = n >= 3 && n % 3 === 0;
  const cols = n === 2 || n === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="gallery" className="t-section">
          {tx.gallery}
        </h2>
        <div role="tablist" aria-label={tx.gallery} className="glass flex gap-1 rounded-full p-1">
          {sets.map((s, i) => {
            const on = s === active;
            return (
              <button
                key={s}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${s}`}
                aria-selected={on}
                aria-controls={`panel-${s}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(s)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 sm:px-4 sm:text-[14px] ${on ? "bg-[rgba(70,170,130,0.28)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" : "text-muted hover:text-white"}`}
              >
                {tx.gallerySets[s]}
                {count(s) > 0 && <span className={`tabular ml-1.5 text-[11.5px] ${on ? "text-white/70" : "text-subtle"}`}>{count(s)}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`} className="mt-4 sm:mt-6">
        {active === "interior" && tours.length > 0 && (
          <div className={`scroll-row -mx-5 mb-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:mb-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 ${tours.length === 2 || tours.length === 4 ? "" : "lg:grid-cols-3"}`}>
            {tours.map((v) => (
              <a
                key={v.url}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex w-[78%] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[20px] border border-line p-4 sm:w-auto sm:p-5"
                style={{ background: "radial-gradient(120% 90% at 0% 0%, rgba(70,170,130,0.30), rgba(16,23,18,0.95) 62%), #101712" }}
              >
                <span className="flex items-center justify-between">
                  <span className="glass-photo inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-white">
                    <Rotate3d aria-hidden size={14} /> {tx.tourKind[v.kind]}
                  </span>
                  <ArrowUpRight aria-hidden size={18} className="text-white/70 transition-transform duration-300 ease-spring group-hover:rotate-45" />
                </span>
                <span className="mt-6 block">
                  <span className="block font-display text-[18px] leading-snug text-white sm:text-[20px]">{v.name}</span>
                  <span className="mt-1 block text-[12.5px] text-white/60">{tx.tourBy(v.source)}</span>
                  <span className="mt-3 inline-block text-[13px] font-medium text-emerald-text">{tx.tourOpen} →</span>
                </span>
              </a>
            ))}
          </div>
        )}

        {active === "interior" && shown.length === 0 && tours.length === 0 && (
          <div className="flex flex-col items-start gap-4 rounded-[20px] border border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8" style={{ background: "linear-gradient(135deg, rgba(47,61,51,0.6), rgba(16,23,18,1) 70%)" }}>
            <div>
              <p className="font-display text-[20px] leading-tight sm:text-[24px]">{tx.noInteriorTitle}</p>
              <p className="mt-1.5 max-w-lg text-[14px] text-muted">{tx.noInteriorBody}</p>
            </div>
            <a href={viewingHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary shrink-0">
              <WhatsAppIcon size={18} /> {tx.noInteriorCta}
            </a>
          </div>
        )}

        {shown.length > 0 && (
          <div className={`scroll-row -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 ${cols}`}>
            {shown.map((g, i) => (
              <figure key={`${active}-${g.url}`} className={`w-[84%] shrink-0 snap-center overflow-hidden rounded-[20px] border border-line bg-surface sm:w-auto ${i === 0 && feature ? "lg:col-span-2 lg:row-span-2" : ""}`}>
                <button type="button" onClick={() => setOpen(i)} aria-label={tx.openPhoto(g.caption)} className={`group relative block aspect-[4/3] w-full overflow-hidden ${i === 0 && feature ? "lg:aspect-auto lg:h-[calc(100%-46px)]" : n === 2 || n === 4 ? "lg:aspect-[16/10]" : ""}`}>
                  <Image
                    src={g.url}
                    alt={g.caption}
                    fill
                    sizes={i === 0 && feature ? "(min-width: 1024px) 760px, (min-width: 640px) 50vw, 84vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 84vw"}
                    className="object-cover transition-transform duration-[900ms] ease-apple group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-3 left-3">
                    <ImageBadge label={g.label} lang={lang} />
                  </span>
                </button>
                <figcaption className="truncate px-4 py-3 text-[13px] text-muted sm:text-[14px]">{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        {hasIllustration && active === "interior" && <p className="mt-3 text-[12.5px] text-muted sm:text-[13px]">{tx.illustrationNote}</p>}
      </div>

      {open !== null && shown[open] && <Lightbox images={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} lang={lang} />}
    </div>
  );
}

function Lightbox({ images, index, onIndex, onClose, lang }: { images: GalleryImage[]; index: number; onIndex: (i: number) => void; onClose: () => void; lang: Lang }) {
  const tx = dict(lang).project;
  const ref = useRef<HTMLDialogElement>(null);
  const g = images[index];
  const many = images.length > 1;
  const go = useCallback((step: number) => onIndex((index + step + images.length) % images.length), [index, images.length, onIndex]);

  useEffect(() => {
    const dlg = ref.current;
    if (dlg && !dlg.open) dlg.showModal();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const touch = useRef(0);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (many && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
      aria-label={g.caption}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-[rgba(6,10,8,0.86)] p-0 text-white backdrop-blur-xl backdrop:bg-transparent"
    >
      <div className="relative flex h-full flex-col" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="relative mx-auto mt-14 mb-24 w-full max-w-6xl flex-1 px-3 sm:px-16" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <Image key={g.url} src={g.url} alt={g.caption} fill sizes="100vw" quality={88} className="object-contain" />
        </div>
        <div className="glass-photo absolute bottom-5 left-1/2 flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-3 rounded-full py-2 pr-4 pl-2">
          <ImageBadge label={g.label} lang={lang} />
          <span className="truncate text-[13.5px]">{g.caption}</span>
          {many && <span className="tabular shrink-0 text-[12px] text-white/60">{index + 1} / {images.length}</span>}
        </div>
        <button type="button" onClick={onClose} aria-label={tx.closePhoto} className="glass-photo absolute top-3 right-3 grid size-10 place-items-center rounded-full" autoFocus>
          <X aria-hidden size={18} />
        </button>
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={tx.prevPhoto} className="glass-photo absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full sm:grid">
              <ChevronLeft aria-hidden size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={tx.nextPhoto} className="glass-photo absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 place-items-center rounded-full sm:grid">
              <ChevronRight aria-hidden size={20} />
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
