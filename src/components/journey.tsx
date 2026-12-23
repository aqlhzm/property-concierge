"use client";

import { ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lp } from "@/i18n/config";
import { useLang, useT } from "@/i18n/client";
import { createFilm, type FilmTier, type Light } from "./journey-film";
import { PACE, PHONE_FRAMES } from "./journey-motion";

export type JourneyStep = { n: string; title: string; body: string; online: boolean };

/** Share of the scroll that drives the drive in; the rest holds at the front door with the CTA. */
const FILM_SHARE = 0.86;

/** Arrival: the real photo of the semi-D at dusk, which the 3D drive hands over to at the front gate. */
const HOUSE = { w: 1254, h: 1254, src: "/journey/house.webp" };
/** Front door area of the house, where the camera comes to rest */
const DOOR = { x: 610, y: 760 };
/** Lights that glow up as you arrive, in % of the house photo (x, y, size) */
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
/** Share of the drive (0..1) by which the film has come to rest in front of the home. The last frame is set up to
 * match the photo exactly, so the photo dissolves in over a picture that is standing still. */
const FILM_END = 0.88;
const ARRIVE_FROM = 0.875;
const ARRIVE_TO = 0.925;
/** Drawn a touch larger than the screen, so there is room to sway and lean without showing an edge */
const OVERSCAN = 1.035;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

/** Even speed, then a gentle brake over the last stretch: the film comes to rest instead of stopping dead */
const BRAKE = 0.8;
const glide = (t: number) => (t < BRAKE ? t : t - (t - BRAKE) ** 2 / (2 * (1 - BRAKE))) / ((1 + BRAKE) / 2);

/** The film: frames rendered offline in Blender (Cycles), all cut from the same 1440px renders */
const LAST = PACE.length - 1;
const LANDSCAPE: FilmTier = { dir: "/journey/drive/l", frames: PACE.map((_, i) => i), grid: [48, 27], keep: 9, requests: 6 };
const PORTRAIT: FilmTier = { dir: "/journey/drive/p", frames: PHONE_FRAMES, grid: [27, 48], keep: 7, requests: 6 };
/** Android phones range widely in power: smaller frames, quicker to decode */
const PORTRAIT_LITE: FilmTier = { ...PORTRAIT, dir: "/journey/drive/s", motionDir: PORTRAIT.dir, keep: 6, requests: 4 };

/** The frame (with a fraction) that is due at share g of the film */
function frameAt(g: number) {
  let lo = 0;
  let hi = LAST;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (PACE[mid] <= g) lo = mid;
    else hi = mid;
  }
  return lo + clamp01((g - PACE[lo]) / (PACE[hi] - PACE[lo]));
}

/** Specks of light in the air, in a box in front of the camera: pollen in the sunset, fireflies by the time you are home */
type Mote = { x: number; y: number; z: number; r: number; seed: number };
const makeMotes = (n: number): Mote[] =>
  Array.from({ length: n }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), r: 0.5 + Math.random(), seed: Math.random() * 100 }));

const GOLD: Light["rgb"] = [1, 0.84, 0.55];
const FIREFLY: Light["rgb"] = [0.89, 1, 0.59];
const LAMPLIGHT: Light["rgb"] = [1, 0.8, 0.5];

/**
 * The concierge journey as a short animated film: the reader's scroll follows a little red car through the
 * Wellington Garden gate at sunset, up over the hedge garden, past the clubhouse and playground, and down to the
 * front of a semi-D as its lamps come on, where the scene hands over to the real photo of the home. Each step of
 * the journey takes its turn along the way. The film is a sequence of frames rendered offline in Blender
 * (scripts/journey-blender) and drawn by journey-film.ts, which also rebuilds the moments between frames. Specks of
 * light, a slight camera sway and a lean towards the pointer keep it alive when the scroll rests.
 * Native scrolling (the page is never hijacked). Frames load only when the section comes near, coarse first.
 * With reduced motion or data saver, a still layout shows instead.
 */
export function Journey({ steps }: { steps: JourneyStep[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const meterRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<"film" | "still">("film");
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(false);
  const lang = useLang();
  const t = useT();
  const total = steps.length;
  const phases = t.journey.phases;

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData || typeof createImageBitmap === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off: respect the reader's motion and data settings (and very old browsers)
      setMode("still");
      return;
    }
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const stage = wrap.firstElementChild as HTMLElement;
    let vw = Math.max(1, stage.clientWidth);
    let vh = Math.max(1, stage.clientHeight);
    const lite = "lite" in document.documentElement.dataset;
    const upright = vw / vh < 1;
    const film = createFilm(canvas, !upright ? LANDSCAPE : lite ? PORTRAIT_LITE : PORTRAIT, HOUSE.src, () => setReady(true));
    if (!film) {
      setMode("still");
      return;
    }
    const onLost = () => setMode("still");
    canvas.addEventListener("webglcontextlost", onLost);

    let raf = 0;
    let last = 0;
    let shown = 0;
    let speed = 0;
    let placed = false;
    let lastStep = -1;
    let lastDone = false;
    /** 0 while the film moves, easing to 1 at rest: the picture then settles on a whole frame */
    let rest = 0;
    let odd = false;
    /** Running average of the time between ticks; a device that can't keep up gets a smaller canvas */
    let pace = 1 / 60;
    let sharpness = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
    const tierFrames = upright ? PHONE_FRAMES : LANDSCAPE.frames;
    /** The crop's size as shares of the square render it was cut from */
    const crop = upright ? { w: 9 / 16, h: 1 } : { w: 1, h: 9 / 16 };

    const size = () => {
      vw = Math.max(1, stage.clientWidth);
      vh = Math.max(1, stage.clientHeight);
      const w = Math.round(vw * sharpness);
      const h = Math.round(vh * sharpness);
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(stage);

    // The lean: towards the pointer, or with the phone's tilt where the browser shares it
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let level: { b: number; g: number } | null = null;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lean.tx = (e.clientX / window.innerWidth) * 2 - 1;
      lean.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      level ??= { b: e.beta, g: e.gamma };
      // However the phone is held slowly becomes the new level
      level.b += (e.beta - level.b) * 0.01;
      level.g += (e.gamma - level.g) * 0.01;
      lean.tx = Math.min(1, Math.max(-1, (e.gamma - level.g) / 16));
      lean.ty = Math.min(1, Math.max(-1, (e.beta - level.b) / 16));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("deviceorientation", onTilt);

    /**
     * Where the square render sits on the stage (side and top left corner, CSS px). Film and photo share it, which
     * is what makes the hand over seamless. d (0..1) is the last slow push in to the front door.
     */
    const view = (d: number, now: number) => {
      const side = Math.max(vw / crop.w, vh / crop.h) * OVERSCAN * (1 + 0.13 * d);
      const px = lerp(0.5, DOOR.x / HOUSE.w, d);
      const py = lerp(0.5, DOOR.y / HOUSE.h, d);
      const cy = lerp(0.5, vw < 768 ? 0.4 : 0.5, d);
      const sway = 0.0016 * side;
      const room = 0.0085 * side;
      let x = vw / 2 - px * side - lean.x * room + Math.sin(now / 2900) * sway;
      let y = vh * cy - py * side - lean.y * room * 0.7 + Math.sin(now / 2300 + 1) * sway;
      // Never past the edge of the picture
      const ex = ((1 - crop.w) / 2) * side;
      const ey = ((1 - crop.h) / 2) * side;
      x = Math.min(-ex, Math.max(vw + ex - side, x));
      y = Math.min(-ey, Math.max(vh + ey - side, y));
      return { side, x, y, film: { x: x + ex, y: y + ey, w: side * crop.w, h: side * crop.h } };
    };

    const motes = makeMotes(lite ? 18 : vw < 768 ? 26 : 46);
    /** The specks drift on their own and stream past with the camera, so the scroll is felt in the air */
    const addMotes = (out: Light[], f: number, dt: number, now: number) => {
      const night = smooth(range(f, 0.55, 0.85));
      const s = now / 1000;
      for (const m of motes) {
        m.z -= dt * 0.012 + speed * dt * 1.6;
        if (m.z < 0.04 || m.z > 1) {
          m.z = m.z > 1 ? 0.05 : 1;
          m.x = Math.random() * 2 - 1;
          m.y = Math.random() * 2 - 1;
        }
        const depth = 0.35 + m.z * 1.3;
        const x = vw * (0.5 + (0.62 * (m.x + 0.05 * Math.sin(s * 0.5 + m.seed)) - lean.x * 0.03) / depth);
        const y = vh * (0.46 + (0.5 * (m.y + 0.07 * Math.sin(s * 0.37 + m.seed * 2)) - lean.y * 0.02) / depth);
        const r = ((vw < 768 ? 5 : 7) * m.r) / depth;
        // Fade in far away and out right by the lens; fireflies blink, pollen only shimmers
        const near = Math.min(1, (1 - m.z) * 6) * Math.min(1, (m.z - 0.04) * 8);
        const pulse = Math.sin(s * (0.8 + m.r * 0.7) + m.seed);
        const day = (0.4 + 0.18 * pulse) * (1 - night) * near;
        const dark = Math.max(0, pulse) ** 2 * 0.85 * night * near;
        if (day > 0.01) out.push({ x, y, r, rgb: GOLD, a: day, tight: 3 });
        if (dark > 0.01) out.push({ x, y, r: r * 1.3, rgb: FIREFLY, a: dark, tight: 3 });
      }
    };

    /** The progress bar and the distance, written only when they change */
    const written = new Map<HTMLElement, string>();
    const write = (el: HTMLElement | null, value: string, set: (el: HTMLElement, v: string) => void) => {
      if (!el || written.get(el) === value) return;
      written.set(el, value);
      set(el, value);
    };
    const setText = (el: HTMLElement, v: string) => {
      el.textContent = v;
    };
    const setFill = (el: HTMLElement, v: string) => {
      el.style.transform = `scaleX(${v})`;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const gap = last ? (now - last) / 1000 : 1 / 60;
      const dt = Math.min(0.05, gap);
      last = now;
      const r = wrap.getBoundingClientRect();
      const scrollable = r.height - vh;
      const p = scrollable > 0 ? clamp01(-r.top / scrollable) : 0;
      const target = Math.min(1, p / FILM_SHARE);
      // The camera has weight: a spring without bounce picks up and lets go smoothly, at any refresh rate
      if (placed) {
        const w = 9;
        const behind = shown - target;
        const pull = (speed + w * behind) * dt;
        const e = Math.exp(-w * dt);
        speed = (speed - w * pull) * e;
        shown = target + (behind + pull) * e;
      } else {
        placed = true;
        shown = target;
      }
      if (Math.abs(target - shown) < 0.00005 && Math.abs(speed) < 0.0005) {
        shown = target;
        speed = 0;
      }
      const f = clamp01(shown);
      const g = glide(range(f, 0, FILM_END));

      // Which frame is due, and how far along to the next one kept
      const due = frameAt(g);
      let k = Math.min(tierFrames.length - 1, Math.floor((due / LAST) * (tierFrames.length - 1)));
      while (k > 0 && tierFrames[k] > due) k--;
      while (k < tierFrames.length - 2 && tierFrames[k + 1] <= due) k++;
      const between = k < tierFrames.length - 1 ? clamp01((due - tierFrames[k]) / (tierFrames[k + 1] - tierFrames[k])) : 0;
      film.prepare(between > 0.5 ? k + 1 : k, speed < 0 ? -1 : 1);
      if (r.top > vh || r.bottom < 0) return;

      // Resting, Android draws every other tick: only the slow drift is left to see
      const still = Math.abs(speed) < 0.004;
      odd = !odd;
      if (lite && still && rest > 0.99 && odd) return;
      if (!still && gap < 0.2) {
        pace += (gap - pace) * 0.03;
        if (pace > 1 / 42 && sharpness > 0.65) {
          sharpness = Math.max(0.65, sharpness * 0.8);
          pace = 1 / 60;
          size();
        }
      }
      rest = still ? Math.min(1, rest + dt * 2.2) : Math.max(0, rest - dt * 5);
      const t = lerp(between, Math.round(between), smooth(rest));

      const ease = 1 - Math.exp(-dt * 3.5);
      lean.x += (lean.tx - lean.x) * ease;
      lean.y += (lean.ty - lean.y) * ease;

      // Arrival: the photo of the home takes over from the last frame, while both push in towards the door
      const v = view(easeInOut(range(f, FILM_END - 0.03, 1)), now);
      const lights: Light[] = [];
      LAMPS.forEach(([x, y, w], i) => {
        const a = clamp01((f - 0.9 - i * 0.006) * 24);
        if (a > 0) lights.push({ x: v.x + (x / 100) * v.side, y: v.y + (y / 100) * v.side, r: (w / 200) * 0.8 * v.side, rgb: LAMPLIGHT, a: a * 0.8, tight: 2.1 });
      });
      addMotes(lights, f, dt, now);
      film.draw(k, t, v.film, { x: v.x, y: v.y, w: v.side, h: v.side, alpha: smooth(range(f, ARRIVE_FROM, ARRIVE_TO)) }, lights, { w: vw, h: vh });

      // Readout: distance to the door, where you are, and the progress bar
      write(meterRef.current, String(Math.round((1 - g) * 180)), setText);
      write(phaseRef.current, phases[due < 0.24 * LAST ? 0 : due < 0.6 * LAST ? 1 : due < 0.82 * LAST ? 2 : 3], setText);
      segRefs.current.forEach((el, i) => write(el, clamp01(f * total - i).toFixed(3), setFill));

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
    };

    // Load the 3D scene a screen or so early; only run while the section is near the screen
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) {
          film.load();
          last = 0;
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(wrap);
    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      film.dispose();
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
        {/* Scene: the 3D film, and the photo of the home it arrives at */}
        <div aria-hidden className="drive-scene absolute inset-0">
          <canvas ref={canvasRef} className={`drive-canvas absolute inset-0 size-full ${ready ? "is-ready" : ""}`} />
        </div>

        {/* Legibility. Phones: the copy sits low, so the bottom darkens. Desktop: the left darkens. */}
        {/* Both edges start in the page colour itself, so the film melts into the sections above and below with no line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[22%] bg-[linear-gradient(to_bottom,#090e0b_0%,rgba(9,14,11,0.82)_30%,rgba(9,14,11,0.35)_65%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(to_top,#090e0b_0%,rgba(9,14,11,0.84)_32%,rgba(9,14,11,0.34)_68%,transparent_100%)] md:hidden" />
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(9,14,11,0.82)_0%,rgba(9,14,11,0.58)_24%,rgba(9,14,11,0.16)_46%,transparent_60%)] md:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-56 bg-[linear-gradient(to_top,#090e0b_0%,rgba(9,14,11,0.7)_40%,transparent_100%)] md:block" />

        {/* Readout: where you are and how far to the door */}
        <div className="pointer-events-none absolute inset-x-0 top-[calc(64px+var(--safe-top))] px-4 sm:px-8 md:top-[96px]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div aria-hidden className="film-hud inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] text-white/90 uppercase md:text-[12px]">
              <span className="film-hud-dot size-1.5 rounded-full" />
              <span ref={phaseRef}>{phases[0]}</span>
              <span className="text-white/35">·</span>
              <span className="tabular">
                <span ref={meterRef} className="inline-block min-w-[1.9em] text-right">
                  180
                </span>{" "}
                m
              </span>
            </div>
            <span className="rounded-full bg-black/50 px-2.5 py-1 text-[10.5px] text-white/75">{t.journey.illustration}</span>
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
                        <span
                          ref={(el) => {
                            segRefs.current[i] = el;
                          }}
                          className="film-seg block h-full rounded-full"
                        />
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
              className="film-next group hidden min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/12 bg-black/50 py-1.5 pr-3 pl-3.5 text-left text-[13px] md:flex"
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
