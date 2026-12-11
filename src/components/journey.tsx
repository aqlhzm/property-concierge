"use client";

import { ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lp } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";

export type JourneyStep = { n: string; title: string; body: string; online: boolean };

/** Share of the scroll that drives the drive in; the rest holds at the front door with the CTA. */
const FILM_SHARE = 0.86;

/** The scene: Wellington Garden's gate (split into two depth layers) and the semi-D at dusk. */
const GATE = { w: 1171, h: 1280, front: "/journey/gate-front.webp", back: "/journey/gate-back.webp" };
const HOUSE = { w: 1254, h: 1254, src: "/journey/house.webp" };
/** Where the camera starts (gate framed), the arch it flies through, and the end of the street beyond */
const GATE_START = { x: 585, y: 900 };
const ARCH = { x: 388, y: 925 };
const STREET_END = { x: 440, y: 985 };
/** Front door area of the house, where the camera comes to rest */
const DOOR = { x: 610, y: 760 };
/** Lights that switch on as you arrive, in % of the house photo (x, y, size) */
const LAMPS: [number, number, number][] = [
  [38.5, 46, 15],
  [54.5, 44.5, 16],
  [23, 46, 7],
  [75, 39, 7],
  [28.5, 58, 8],
  [61.5, 56, 8],
  [35.7, 66.5, 9],
  [58.8, 66, 9],
  [3, 65, 7],
  [94.5, 62.5, 8],
  [98.5, 61.5, 6],
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

/**
 * The concierge journey as a drive in: the reader's scroll flies the camera through the Wellington Garden
 * gate, down the street, and brings it to rest at the front door of a home whose lights come on, while each
 * step of the journey takes its turn. The gate is two depth layers (the structure cut out in front, the
 * street behind it with the structure painted out), so the arch really passes the camera.
 * Native scrolling (the page is never hijacked); only transform and opacity change per frame.
 * With reduced motion, the finished home and every step show as a still layout.
 */
export function Journey({ steps }: { steps: JourneyStep[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gateFront = useRef<HTMLDivElement>(null);
  const gateBack = useRef<HTMLDivElement>(null);
  const house = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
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
    if (!wrap) return;

    let raf = 0;
    let shown = 0;
    let lastStep = -1;
    let lastDone = false;

    /** Place an image (natural size w x h) so that image point p sits at the stage centre, at zoom z over "cover" */
    const place = (el: HTMLElement | null, w: number, h: number, p: { x: number; y: number }, z: number, vw: number, vh: number) => {
      if (!el) return;
      const cover = Math.max(vw / w, vh / h);
      const s = cover * z;
      // Phones: the copy sits low, so the point of interest sits above centre
      const cy = vh * (vw < 768 ? 0.38 : 0.5);
      // Keep the image covering the stage: clamp the focus so no edge comes into view
      const x = Math.min(w - vw / 2 / s, Math.max(vw / 2 / s, p.x));
      const y = Math.min(h - (vh - cy) / s, Math.max(cy / s, p.y));
      el.style.transform = `translate3d(${(vw / 2 - x * s).toFixed(2)}px, ${(cy - y * s).toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
    };

    const tick = () => {
      const r = wrap.getBoundingClientRect();
      const scrollable = r.height - window.innerHeight;
      const p = scrollable > 0 ? Math.min(1, Math.max(0, -r.top / scrollable)) : 0;
      const target = Math.min(1, p / FILM_SHARE);
      // The camera follows the scroll with a light easing, so a flick still feels like a glide
      shown += (target - shown) * 0.12;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      const f = shown;
      wrap.style.setProperty("--f", f.toFixed(4));

      const stage = wrap.firstElementChild as HTMLElement;
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;

      // 1. Through the gate (0 to 0.44): the structure rushes past faster than the street behind it
      const g = range(f, 0, 0.44);
      const ge = easeInOut(g);
      const focus = { x: lerp(GATE_START.x, ARCH.x, easeOut(g)), y: lerp(GATE_START.y, ARCH.y, easeOut(g)) };
      const z0 = vw < 768 ? 1.18 : 1;
      place(gateFront.current, GATE.w, GATE.h, focus, z0 + 4.4 * Math.pow(ge, 1.6), vw, vh);
      if (gateFront.current) gateFront.current.style.opacity = String(1 - range(f, 0.36, 0.44));

      // 2. Down the street (0.36 to 0.6): keep pushing towards the end of the road
      const s = range(f, 0.36, 0.6);
      const streetFocus = { x: lerp(focus.x, STREET_END.x, s), y: lerp(focus.y, STREET_END.y, s) };
      // The street layer zooms until the real view through the arch fills the screen, so the painted out
      // areas around the pillars only ever pass by in motion
      place(gateBack.current, GATE.w, GATE.h, streetFocus, z0 + 2.0 * Math.pow(ge, 1.3) + 0.8 * easeInOut(s), vw, vh);
      if (gateBack.current) gateBack.current.style.opacity = String(1 - range(f, 0.48, 0.6));

      // 3. Arrive at the house (0.5 to 1): it settles in from slightly closer, then a slow dolly to the door
      const a = range(f, 0.46, 0.66);
      const d = range(f, 0.62, 1);
      const houseZoom = lerp(1.35, 1, easeOut(a)) + 0.1 * easeInOut(d);
      place(house.current, HOUSE.w, HOUSE.h, { x: lerp(HOUSE.w / 2, DOOR.x, easeInOut(d)), y: lerp(HOUSE.h / 2 + 40, DOOR.y, easeInOut(d)) }, houseZoom, vw, vh);
      if (house.current) house.current.style.opacity = String(range(f, 0.46, 0.6));

      // Readout: distance to the door and where you are
      const m = String(Math.round((1 - f) * 180));
      if (meterRef.current && meterRef.current.textContent !== m) meterRef.current.textContent = m;
      const phase = phases[f < 0.4 ? 0 : f < 0.62 ? 1 : 2];
      if (phaseRef.current && phaseRef.current.textContent !== phase) phaseRef.current.textContent = phase;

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
      { rootMargin: "300px 0px" },
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [total, phases]);

  /** Jump to a step: scroll to the middle of its part of the drive */
  function goTo(i: number) {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    const scrollable = wrap.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + Math.min(0.99, ((i + 0.5) / total) * FILM_SHARE) * scrollable, behavior: "smooth" });
  }

  if (mode === "still") return <JourneyStill steps={steps} />;

  const next = done ? null : active + 1 < total ? steps[active + 1] : null;

  return (
    <div ref={wrapRef} className="journey-film relative" style={{ height: `${(total + 1) * 90}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Scene: full bleed on every screen. Layers are absolutely placed at their natural size and moved with transforms only. */}
        <div aria-hidden className="drive-scene absolute inset-0">
          <div ref={gateBack} className="drive-layer" style={{ width: GATE.w, height: GATE.h }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- transformed at natural size; next/image would resize it */}
            <img src={GATE.back} alt="" width={GATE.w} height={GATE.h} decoding="async" draggable={false} />
          </div>
          <div ref={house} className="drive-layer drive-house" style={{ width: HOUSE.w, height: HOUSE.h, opacity: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- transformed at natural size */}
            <img src={HOUSE.src} alt="" width={HOUSE.w} height={HOUSE.h} decoding="async" draggable={false} className="drive-house-dim" />
            {/* eslint-disable-next-line @next/next/no-img-element -- the same photo, lit, fades in over the dimmed one */}
            <img src={HOUSE.src} alt="" width={HOUSE.w} height={HOUSE.h} decoding="async" draggable={false} className="drive-house-lit" />
            {LAMPS.map(([x, y, size], i) => (
              <span
                key={i}
                className="drive-lamp"
                style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, ["--i" as string]: i }}
              />
            ))}
          </div>
          <div ref={gateFront} className="drive-layer" style={{ width: GATE.w, height: GATE.h }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- transformed at natural size */}
            <img src={GATE.front} alt="" width={GATE.w} height={GATE.h} decoding="async" draggable={false} />
          </div>
        </div>

        {/* Speed: faint light streaks at the edges while the camera is moving fastest */}
        <div aria-hidden className="drive-speed pointer-events-none absolute inset-0" />

        {/* Legibility. Phones: the copy sits low, so the bottom darkens. Desktop: the left darkens. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(9,14,11,0.75)] to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(to_top,rgba(9,14,11,0.96)_0%,rgba(9,14,11,0.86)_38%,rgba(9,14,11,0.4)_70%,transparent_100%)] md:hidden" />
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(9,14,11,0.88)_0%,rgba(9,14,11,0.66)_26%,rgba(9,14,11,0.2)_48%,transparent_62%)] md:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-[rgba(9,14,11,0.85)] to-transparent md:block" />

        {/* Readout: where you are and how far to the door */}
        <div className="pointer-events-none absolute inset-x-0 top-[calc(64px+var(--safe-top))] px-4 sm:px-8 md:top-[96px]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div aria-hidden className="film-hud inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-white/90 uppercase backdrop-blur-md md:text-[12px]">
              <span className="film-hud-dot size-1.5 rounded-full" />
              <span ref={phaseRef}>{phases[0]}</span>
              <span className="text-white/35">·</span>
              <span className="tabular">
                <span ref={meterRef}>180</span> m
              </span>
            </div>
            <span className="rounded-full bg-black/35 px-2.5 py-1 text-[10.5px] text-white/70 backdrop-blur-md">{t.journey.illustration}</span>
          </div>
        </div>

        {/* Copy + progress, anchored low on phones, centred left on desktop */}
        <div className="absolute inset-x-0 bottom-[calc(var(--tabbar-h)+var(--tabbar-gap)+12px)] mx-auto max-w-6xl px-5 sm:px-8 md:top-1/2 md:bottom-auto md:-translate-y-1/2">
          <div className="relative min-h-[178px] md:min-h-[300px] md:max-w-[440px]">
            {steps.map((s, i) => (
              <article
                key={s.n}
                aria-hidden={i !== active || done}
                className={`film-chapter absolute inset-x-0 bottom-0 md:top-0 md:bottom-auto ${i === active && !done ? "is-active" : i < active || done ? "is-past" : ""}`}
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
                <h3 className="mt-2 font-display text-[30px] leading-tight text-white md:text-[46px]">{s.title}</h3>
                <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-white/85 md:mt-3 md:text-[17px]">{s.body}</p>
              </article>
            ))}

            {/* Finale: you are at the door; the keys are next */}
            <div aria-hidden={!done} className={`film-chapter film-finale absolute inset-x-0 bottom-0 md:top-0 md:bottom-auto ${done ? "is-active" : ""}`}>
              <span className="film-key grid size-12 place-items-center rounded-full bg-[#f6e2ad]/15 text-[#f6e2ad] ring-1 ring-[#f6e2ad]/40">
                <KeyRound size={22} />
              </span>
              <h3 className="mt-3 font-display text-[30px] leading-tight text-white md:text-[46px]">{t.journey.finaleTitle}</h3>
              <p className="mt-2 max-w-md text-[15px] text-white/85 md:text-[17px]">{t.journey.finaleBody}</p>
              <Link href={lp(lang, "/enquire")} tabIndex={done ? 0 : -1} className="btn btn-primary mt-5">
                {t.journey.cta} <ArrowRight aria-hidden size={16} />
              </Link>
            </div>
          </div>

          <div className={`mt-4 flex items-center gap-3 pr-14 transition-opacity duration-300 md:mt-8 md:pr-0 ${done ? "pointer-events-none opacity-0" : "opacity-100"}`}>
            {/* Progress: one segment per step, tap to jump */}
            <nav aria-label={t.journey.stepsLabel} className="min-w-0 flex-1 md:max-w-[440px]">
              <ol className="grid grid-cols-7 gap-1.5">
                {steps.map((s, i) => (
                  <li key={s.n}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={t.journey.stepLabel(s.n, s.title)}
                      aria-current={i === active && !done ? "step" : undefined}
                      className="block w-full py-3"
                    >
                      <span className="block h-[3px] overflow-hidden rounded-full bg-white/15">
                        <span className="film-seg block h-full rounded-full" style={{ ["--i" as string]: i }} />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            {/* Up next */}
            <button
              type="button"
              onClick={() => goTo(next ? active + 1 : total)}
              tabIndex={done ? -1 : 0}
              className="film-next group hidden min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/12 bg-black/30 py-1.5 pr-3 pl-3.5 text-left text-[13px] backdrop-blur-md md:flex"
            >
              <span className="text-white/50">{t.journey.next}</span>
              <span key={next?.n ?? "keys"} className="film-next-title text-white/90">
                {next ? next.title : t.journey.keysNext}
              </span>
              <ArrowRight aria-hidden size={14} className="text-white/50 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion: the finished home and every step, still. */
function JourneyStill({ steps }: { steps: JourneyStep[] }) {
  const lang = useLang();
  const t = useT();
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- local, already sized */}
      <img src={HOUSE.src} alt={t.journey.stillAlt} className="aspect-video w-full rounded-[24px] object-cover" />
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
