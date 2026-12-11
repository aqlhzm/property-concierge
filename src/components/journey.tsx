"use client";

import { ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lp } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";

export type JourneyStep = { n: string; title: string; body: string; online: boolean };

export type JourneyFilm = {
  /** Scroll-scrubbed film: blueprint (first frame) to the finished home (last frame) */
  src: string;
  /** Smaller encode for phones */
  srcSmall: string;
  /** VP9 encode for browsers without H.264 */
  srcVp9: string;
  /** First frame (blueprint) */
  poster: string;
  /** Last frame (finished home), shown with reduced motion */
  still: string;
};

/** Share of the scroll that drives the film; the rest holds on the finished home with the CTA. */
const FILM_SHARE = 0.86;

/**
 * The concierge journey as a scroll-driven film, in the manner of Apple product pages:
 * the reader's scroll turns a blueprint of a real development into the finished home,
 * while each step of the journey takes its turn on a glass panel. Native scrolling
 * (the page is never hijacked); the film follows the scroll with a light easing.
 * With reduced motion, the finished home and every step show as a still layout.
 */
export function Journey({ steps, film }: { steps: JourneyStep[]; film: JourneyFilm }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"film" | "still">("film");
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(false);
  const lang = useLang();
  const t = useT();
  const total = steps.length;
  const phases = t.journey.phases;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off: respect the reader's motion setting
      setMode("still");
      return;
    }
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;

    const h264 = video.canPlayType('video/mp4; codecs="avc1.640028"') !== "";
    video.src = !h264 ? film.srcVp9 : window.matchMedia("(min-width: 768px)").matches ? film.src : film.srcSmall;
    video.load();
    // iOS only paints seeked frames once the video has played: play muted, then pause.
    video.play().then(() => video.pause()).catch(() => {});

    let raf = 0;
    let shown = 0;
    let lastStep = -1;
    let lastDone = false;
    const tick = () => {
      const r = wrap.getBoundingClientRect();
      const scrollable = r.height - window.innerHeight;
      const p = scrollable > 0 ? Math.min(1, Math.max(0, -r.top / scrollable)) : 0;
      const f = Math.min(1, p / FILM_SHARE);
      wrap.style.setProperty("--f", f.toFixed(4));

      // Build readout: percentage and phase follow the film
      const pct = String(Math.round(f * 100));
      if (pctRef.current && pctRef.current.textContent !== pct) pctRef.current.textContent = pct;
      const phase = phases[f < 0.34 ? 0 : f < 0.62 ? 1 : 2];
      if (phaseRef.current && phaseRef.current.textContent !== phase) phaseRef.current.textContent = phase;

      // Film follows the scroll with a light easing (never more than ~4 frames behind)
      const dur = video.duration || 0;
      if (dur > 0) {
        shown += (f - shown) * 0.14;
        if (Math.abs(f - shown) < 0.0005) shown = f;
        const t = Math.min(dur - 0.04, shown * dur);
        if (!video.seeking && Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
      }

      const step = Math.min(total - 1, Math.floor(f * total));
      if (step !== lastStep) {
        lastStep = step;
        setActive(step);
      }
      const isDone = p > FILM_SHARE + 0.02;
      if (isDone !== lastDone) {
        lastDone = isDone;
        setDone(isDone);
      }
      raf = requestAnimationFrame(tick);
    };

    // Only run while the section is near the screen
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [total, film.src, film.srcSmall, film.srcVp9, phases]);

  /** Jump to a step: scroll to the middle of its part of the film */
  function goTo(i: number) {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    const scrollable = wrap.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / total) * FILM_SHARE * scrollable, behavior: "smooth" });
  }

  if (mode === "still") return <JourneyStill steps={steps} film={film} />;

  const next = done ? null : active + 1 < total ? steps[active + 1] : null;

  return (
    <div ref={wrapRef} className="journey-film relative" style={{ height: `${(total + 1) * 85}svh` }}>
      {/* Transparent stage: the page's own soft light shows through, so there are no hard bands above or below */}
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[calc(60px+var(--safe-top))] pb-[calc(var(--tabbar-h)+var(--tabbar-gap)+12px)] md:block md:p-0">
        {/* Light behind the film: emerald while the blueprint glows, warm gold once the home is finished */}
        <div aria-hidden className="film-glow film-glow-emerald pointer-events-none absolute inset-x-0 top-0 h-[70%] md:h-full" />
        <div aria-hidden className="film-glow film-glow-gold pointer-events-none absolute inset-x-0 top-0 h-[70%] md:h-full" />

        {/* Film: 3:2 on phones (both homes stay in view, larger than a 16:9 strip), full bleed on desktop.
            Edges feather into the page; the camera pushes in slowly as the home comes together. */}
        <div className="film-frame relative aspect-[3/2] w-full shrink-0 overflow-hidden md:absolute md:inset-0 md:aspect-auto">
          <video
            ref={videoRef}
            poster={film.poster}
            muted
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
            disablePictureInPicture
            className="film-video absolute inset-0 h-full w-full object-cover"
          />
          {/* Drafting light: sweeps across while the blueprint is being drawn */}
          <div aria-hidden className="film-scan pointer-events-none absolute inset-y-0 w-24" />

          {/* Build readout */}
          <div aria-hidden className="film-hud pointer-events-none absolute bottom-[23%] left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-white/90 uppercase backdrop-blur-md sm:left-8 md:right-8 md:bottom-[24%] md:left-auto md:text-[12px]">
            <span className="film-hud-dot size-1.5 rounded-full" />
            <span ref={phaseRef}>{t.journey.phases[0]}</span>
            <span className="text-white/35">·</span>
            <span className="tabular">
              {t.journey.built} <span ref={pctRef}>0</span>%
            </span>
          </div>
        </div>

        {/* Desktop legibility: darken the left (copy) and the bottom (progress) */}
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(9,14,11,0.9)_0%,rgba(9,14,11,0.72)_26%,rgba(9,14,11,0.28)_46%,transparent_60%)] md:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-[rgba(9,14,11,0.85)] to-transparent md:block" />

        {/* Progress: one segment per step, tap to jump. Phones: right under the film, in sync with it. */}
        <nav
          aria-label={t.journey.stepsLabel}
          className="relative z-10 mx-auto -mt-2 w-full max-w-6xl shrink-0 px-5 sm:px-8 md:absolute md:inset-x-0 md:bottom-8 md:mt-0"
        >
          <ol className="grid grid-cols-7 gap-1.5">
            {steps.map((s, i) => (
              <li key={s.n}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t.journey.stepLabel(s.n, s.title)}
                  aria-current={i === active && !done ? "step" : undefined}
                  className="group block w-full py-2.5 text-left"
                >
                  <span className="block h-[3px] overflow-hidden rounded-full bg-white/12">
                    <span className="film-seg block h-full rounded-full" style={{ ["--i" as string]: i }} />
                  </span>
                  <span
                    className={`mt-2 hidden text-[12px] transition-colors duration-300 md:block ${
                      i === active && !done ? "text-white" : "text-white/45 group-hover:text-white/75"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Chapters */}
        <div className="relative mx-auto mt-3 flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-8 md:absolute md:inset-x-0 md:top-1/2 md:mt-0 md:block md:flex-none md:-translate-y-1/2">
          <div className="relative min-h-[150px] flex-1 md:min-h-[300px] md:max-w-[440px]">
            {steps.map((s, i) => (
              <article
                key={s.n}
                aria-hidden={i !== active || done}
                className={`film-chapter absolute inset-x-0 top-0 ${i === active && !done ? "is-active" : i < active || done ? "is-past" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-display text-[40px] leading-none text-emerald-text tabular md:text-[64px]">{s.n}</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      s.online ? "bg-forest text-emerald-text" : "bg-sage-deep text-sage-text"
                    }`}
                  >
                    {s.online ? t.journey.onSite : t.journey.withAqil}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-[28px] leading-tight text-white md:text-[46px]">{s.title}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/80 md:mt-3 md:text-[17px]">{s.body}</p>
              </article>
            ))}

            {/* Finale: the home is finished; the keys are next */}
            <div aria-hidden={!done} className={`film-chapter film-finale absolute inset-x-0 top-0 ${done ? "is-active" : ""}`}>
              <span className="film-key grid size-12 place-items-center rounded-full bg-[#f6e2ad]/15 text-[#f6e2ad] ring-1 ring-[#f6e2ad]/40">
                <KeyRound size={22} />
              </span>
              <h3 className="mt-3 font-display text-[28px] leading-tight text-white md:text-[46px]">{t.journey.finaleTitle}</h3>
              <p className="mt-2 max-w-md text-[15px] text-white/80 md:text-[17px]">{t.journey.finaleBody}</p>
              <Link href={lp(lang, "/enquire")} tabIndex={done ? 0 : -1} className="btn btn-primary mt-5">
                {t.journey.cta} <ArrowRight aria-hidden size={16} />
              </Link>
            </div>
          </div>

          {/* Up next: what the following step is, so the screen reads as a path, not a single slide */}
          <button
            type="button"
            onClick={() => goTo(next ? active + 1 : total)}
            tabIndex={done ? -1 : 0}
            aria-hidden={done}
            className={`film-next group mt-1 flex [@media(max-height:620px)]:hidden min-h-11 shrink-0 items-center gap-3 self-start rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-4 pl-1.5 text-left transition-opacity duration-300 md:mt-6 ${
              done ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/[0.06] text-emerald-text">
              {next ? <span className="font-display text-[14px] tabular">{next.n}</span> : <KeyRound aria-hidden size={14} />}
            </span>
            <span className="text-[13px] leading-tight">
              <span className="block text-[10.5px] tracking-[0.14em] text-white/50 uppercase">{t.journey.next}</span>
              <span key={next?.n ?? "keys"} className="film-next-title block text-white/90">
                {next ? next.title : t.journey.keysNext}
              </span>
            </span>
            <ArrowRight aria-hidden size={15} className="ml-1 text-white/45 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion: the finished home and every step, still. */
function JourneyStill({ steps, film }: { steps: JourneyStep[]; film: JourneyFilm }) {
  const lang = useLang();
  const t = useT();
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- still frame of the film, already sized */}
      <img src={film.still} alt={t.journey.stillAlt} className="aspect-video w-full rounded-[24px] object-cover" />
      <ol className="mt-6 grid gap-px overflow-hidden rounded-[20px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="flex flex-col gap-3 bg-surface p-6">
            <span className="font-display text-[22px] text-emerald-text">{s.n}</span>
            <h3 className="text-[18px] font-medium">{s.title}</h3>
            <p className="text-[14px] text-muted">{s.body}</p>
          </li>
        ))}
        <li className="flex flex-col justify-between gap-4 bg-[linear-gradient(135deg,rgba(28,74,55,0.6),rgba(47,61,51,0.6))] p-6">
          <p className="text-[15px]">{t.journey.ready}</p>
          <Link href={lp(lang, "/enquire")} className="btn btn-primary self-start">
            {t.journey.cta}
          </Link>
        </li>
      </ol>
    </div>
  );
}
