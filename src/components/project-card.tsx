import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { ImageLabel, Project } from "@/data/types";
import { lp, type Lang } from "@/i18n/config";
import { dict } from "@/i18n/dict";
import { formatRMShort, sqftRange } from "@/lib/format";

export function ImageBadge({ label, lang = "en" }: { label: ImageLabel; lang?: Lang }) {
  return (
    <span className="inline-block rounded-full border border-white/10 bg-black/35 px-2 py-[2px] text-[10px] font-medium tracking-[0.02em] text-white/80 backdrop-blur-md sm:px-2.5 sm:py-[3px] sm:text-[11px]">
      {dict(lang).imageLabel[label]}
    </span>
  );
}

export function PriceLine({ project, className = "", lang = "en" }: { project: Pick<Project, "showPrice" | "priceMin" | "priceMax">; className?: string; lang?: Lang }) {
  const t = dict(lang).card;
  if (!project.showPrice) {
    return <span className={className}>{t.toReconfirm}</span>;
  }
  return (
    <span className={`tabular ${className}`}>
      {formatRMShort(project.priceMin, lang)} {t.to} {formatRMShort(project.priceMax, lang)}
    </span>
  );
}

/** Shared-element name: the card image morphs into the project hero on navigation. */
export const heroTransitionName = (slug: string) => `hero-${slug}`;

/** Image shown on listing cards (falls back to the hero). */
export const cardImage = (p: Pick<Project, "cardImage" | "heroImage">) => p.cardImage ?? p.heroImage;

/** Only morph card to hero when they are the same picture; a different picture just navigates. */
export const cardMorphName = (p: Pick<Project, "slug" | "cardImage" | "heroImage">) => (cardImage(p).url === p.heroImage.url ? heroTransitionName(p.slug) : undefined);

/** Specs in one quiet line: beds, baths, lot; built up underneath */
function SpecLines({ project, lang }: { project: Project; lang: Lang }) {
  const t = dict(lang).card;
  return (
    <>
      <p className="tabular pt-3 text-[12.5px] text-white/75 sm:text-[13px]">
        {project.bedrooms} {t.bed} · {project.bathrooms} {t.bath} · {project.lotSize}
      </p>
      <p className="tabular text-[12.5px] text-white/75 sm:text-[13px]">
        {lang === "ms" ? `${t.builtUp} ${sqftRange(project.builtUpMin, project.builtUpMax, lang)}` : `${sqftRange(project.builtUpMin, project.builtUpMax)} ${t.builtUpSuffix}`}
      </p>
    </>
  );
}

/** Photo layer shared by listing cards: image, top scrim, sheen, source badge, hover arrow */
function CardPhoto({ project, priority, sizes, spotlight, lang }: { project: Project; priority: boolean; sizes: string; spotlight?: string; lang: Lang }) {
  return (
    <>
      <ViewTransition name={cardMorphName(project)} share="morph" default="none">
        <div className="absolute inset-0">
          <Image
            src={cardImage(project).url}
            alt={`${project.name} ${project.productName}: ${cardImage(project).caption}`}
            fill
            quality={85}
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform duration-[900ms] ease-apple group-hover:scale-[1.04]"
          />
        </div>
      </ViewTransition>
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.32),transparent_26%,transparent_50%,rgba(6,12,9,0.55))]" />
      <span className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
        {spotlight && <SpotlightBadge label={spotlight} />}
        <ImageBadge label={cardImage(project).label} lang={lang} />
      </span>
      <span
        aria-hidden
        className="glass-photo absolute top-3 right-3 grid size-9 place-items-center rounded-full text-white transition-[transform,background-color] duration-300 ease-spring group-hover:rotate-45 group-hover:bg-[rgba(70,170,130,0.55)] sm:size-10"
      >
        <ArrowUpRight size={17} />
      </span>
    </>
  );
}

/**
 * Listing card: same language as the homepage gallery. The photo fills the card and the details
 * sit on a frosted glass panel along its foot.
 */
export function ProjectCard({ project, priority = false, lang = "en" }: { project: Project; priority?: boolean; lang?: Lang }) {
  const t = dict(lang).card;
  return (
    <Link
      href={lp(lang, `/projects/${project.slug}`)}
      className="pg-card group"
      aria-label={`${project.name} ${project.productName}, ${project.location}`}
    >
      <CardPhoto project={project} priority={priority} sizes="(min-width: 1280px) 384px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw" lang={lang} />
      <div className="pg-glass">
        <p className="truncate text-[10.5px] font-medium tracking-[0.14em] text-white/70 uppercase sm:text-[11px]">
          {project.township} · {project.location}
        </p>
        <h3 className="mt-0.5 font-display text-[23px] leading-tight text-white sm:text-[25px]">{project.name}</h3>
        <p className="text-[13.5px] font-medium sm:text-[14px]" style={{ color: project.theme.accent }}>
          {project.productName}
        </p>
        <SpecLines project={project} lang={lang} />
        <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
          <div className="min-w-0">
            <p className="text-[11.5px] text-white/60">{project.showPrice ? project.priceRangeLabel : t.availability}</p>
            <PriceLine project={project} lang={lang} className="text-[15.5px] font-medium text-white sm:text-[17px]" />
          </div>
          <span className="shrink-0 text-[13px] font-medium text-emerald-text">{t.view}</span>
        </div>
      </div>
    </Link>
  );
}

/** Small emerald glass marker for the spotlight development (replaces the orange flame pill) */
export function SpotlightBadge({ label }: { label: string }) {
  return (
    <span className="pill-active inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] font-semibold tracking-wide sm:px-3 sm:py-1 sm:text-[12px]">
      <Sparkles aria-hidden size={12} strokeWidth={2.2} />
      {label}
    </span>
  );
}

/** Wide card for the spotlight development, at the top of listings: full photo, glass panel bottom left. */
export function FeaturedProjectCard({ project, priority = false, lang = "en" }: { project: Project; priority?: boolean; lang?: Lang }) {
  const spotlight = project.spotlight;
  const t = dict(lang).card;
  return (
    <Link
      href={lp(lang, `/projects/${project.slug}`)}
      className="pg-card group !aspect-[4/5.6] sm:!aspect-[16/11] lg:!aspect-[16/8]"
      aria-label={`${project.name} ${project.productName}, ${project.township}${spotlight ? `, ${spotlight.label}` : ""}`}
    >
      <CardPhoto project={project} priority={priority} sizes="(min-width: 1280px) 1152px, 100vw" spotlight={spotlight?.label} lang={lang} />
      <div className="pg-glass sm:!right-auto sm:!w-[min(480px,calc(100%-20px))] lg:!bottom-4 lg:!left-4 lg:!p-6">
        <p className="truncate text-[10.5px] font-medium tracking-[0.14em] text-white/70 uppercase sm:text-[11px]">
          {project.township} · {project.location} · {project.state}
        </p>
        <h3 className="mt-0.5 font-display text-[26px] leading-[1.08] text-white sm:text-[34px]">{project.name}</h3>
        <p className="mt-0.5 text-[14px] font-medium sm:text-[15px]" style={{ color: project.theme.accent }}>
          {project.productName} · {project.lotSize}
        </p>
        {spotlight && (
          <ul className="mt-3 space-y-1.5 text-[13.5px] leading-snug text-white/85 sm:text-[14.5px]">
            {spotlight.reasons.map((r) => (
              <li key={r} className="flex gap-2.5">
                <span aria-hidden className="mt-[7px] size-1 shrink-0 rounded-full bg-emerald-text" />
                {r}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3.5 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
          <div className="min-w-0">
            <p className="text-[11.5px] text-white/60">{project.showPrice ? project.priceRangeLabel : t.availability}</p>
            <PriceLine project={project} lang={lang} className="text-[16px] font-medium text-white sm:text-[19px]" />
          </div>
          <span className="btn btn-primary !min-h-10 shrink-0 gap-1.5 !px-4 text-[14px] whitespace-nowrap">
            {t.view}
            <ArrowRight aria-hidden size={15} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Listing grid: the spotlight development (if it leads the list) as a wide card, the rest three across. */
export function ProjectGrid({ projects, lang = "en" }: { projects: Project[]; lang?: Lang }) {
  const [first, ...rest] = projects;
  if (!first) return null;
  const lead = first.spotlight ? first : null;
  const others = lead ? rest : projects;
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {lead && <FeaturedProjectCard project={lead} priority lang={lang} />}
      {others.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3">
          {others.map((p, i) => (
            <ProjectCard key={p.slug} project={p} priority={!lead && i === 0} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
