import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CropAnchor, GalleryGroup, Project } from "@/data/projects";
import { projects } from "@/data/projects";
import { SIDEBAR_CASES } from "@/data/site";
import { TagList, primaryButton, secondaryButton } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";

/*
 * New case page (Figma: Case — Nava desktop / mobile 390).
 * Structure: header → cover → Problem/Solution + facts → Key decisions → flow → key screens → design system → More cases.
 * Desktop = lg and up (sidebar layout); below lg the mobile layout (Back link, horizontal scroll rows).
 */

type Token = { hex: string; name: string; role: string };

/** Label/Overline is Inter (body font). Explicit, because h2/h3 default to the heading font. */
const overline = "font-body text-overline uppercase";
const sectionTitle = "font-heading text-title text-content-primary";

/* ---------- Header ---------- */

function CaseHeader({ project }: { project: Project }) {
  // "Home" on both sizes; it returns to the homepage preview of this case (mobile: this case open in the accordion).
  const home = `/?case=${project.id}`;
  const behance = project.behance && (
    <a href={project.behance} target="_blank" rel="noopener noreferrer" className={cn(secondaryButton, "w-full sm:w-auto")}>
      Full case on Behance
      <ArrowUpRight className="arrow-nudge-ne h-4 w-4" aria-hidden />
    </a>
  );
  // Live product is the main action when it exists (Primary). Desktop: Behance, then Primary on the right;
  // mobile: stacked, Primary first.
  const live = project.liveUrl && (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={cn(primaryButton, "w-full sm:w-auto")}>
      Try the web version
      <ArrowUpRight className="arrow-nudge-ne h-4 w-4" aria-hidden />
    </a>
  );

  return (
    <header className="flex flex-col gap-4">
      {/* Desktop has no breadcrumb (2 Dec): two levels repeated the title; home is the logo in the sidebar */}
      {/* Mobile: one 40px tap target back to the case list */}
      <Link
        to={home}
        className="-ml-0.5 flex h-10 w-fit items-center gap-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Home
      </Link>

      {/* One rule for every case: buttons sit under the tags (full width on phones, a left-aligned row from sm)
          and move next to the text from xl. With two buttons the lead would get squeezed earlier, and the
          same rule keeps Nava, My Daily and Book&Bite alike. */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h1 translate="no" className="font-heading text-page text-content-primary">{project.title}</h1>
          <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">{project.description}</p>
          <TagList tags={project.tags} />
        </div>
        {/* No type overline: commercial / personal already shows in the facts card (Role) */}
        {/* Phones: stacked, Primary first. From sm: a row, Primary first on the left. From xl: on the right,
            Behance then Primary (main action at the edge, as on the homepage). */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row-reverse sm:justify-end sm:gap-3 xl:shrink-0 xl:flex-row xl:items-end">
          {behance}
          {live}
        </div>
      </div>
    </header>
  );
}

/* ---------- Overview ---------- */

function Facts({ project }: { project: Project }) {
  const facts = [
    ["Role", project.role],
    ["Scope", project.scope],
    ["Timeline", project.timeline],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <dl className="flex flex-col gap-4 rounded-lg border border-line p-4 lg:w-80 lg:shrink-0 lg:gap-5 lg:p-5">
      {facts.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="text-xs text-content-tertiary">{label}</dt>
          <dd className="text-sm text-content-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const Prose = ({ label, children }: { label: string; children: string }) => (
  <div className="flex flex-col gap-3">
    <h2 className={cn(overline, "text-brand-text")}>{label}</h2>
    <p className="text-pretty text-base text-content-secondary">{children}</p>
  </div>
);

function Overview({ project }: { project: Project }) {
  return (
    <section className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex max-w-[760px] flex-1 flex-col gap-8">
        <Prose label="Problem">{project.problem}</Prose>
        <Prose label="Solution">{project.solution}</Prose>
      </div>
      <Facts project={project} />
    </section>
  );
}

function KeyDecisions({ decisions }: { decisions: string[] }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>Key decisions</h2>
      <ul className="border-b border-line-subtle">
        {decisions.map((d) => (
          <li key={d} className="text-pretty border-t border-line-subtle py-4 text-base text-content-secondary">
            {d}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Flow ---------- */

function Flow({ src, title }: { src: string; title: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>{title}</h2>
      {/* Desktop: the diagram fits the panel. Mobile: it keeps its size and the panel scrolls sideways. */}
      <div className="scrollbar-none overflow-x-auto rounded-lg bg-sidebar-bg p-4 lg:overflow-visible lg:px-6 lg:py-8">
        <img src={src} alt={`${title} diagram`} className="block h-[322px] w-auto max-w-none rounded-sm lg:h-auto lg:w-full lg:rounded-md" />
      </div>
    </section>
  );
}

/* ---------- Key screens ---------- */

/** "Before → after: five tools, one app" breaks after the colon on mobile only (as in Figma). */
const BreakAfterColon = ({ text }: { text: string }) => {
  const i = text.indexOf(": ");
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i + 1)}
      <br className="lg:hidden" /> {text.slice(i + 2)}
    </>
  );
};

/** Figma: Gallery / Phone screen. Bezel = 2.5% of the phone width (S 198 → 5, L 243 → 6, key screens 304 → 7.5), border included; screen ratio 786:1704; corners and island scale with the width. A fixed 5px bezel made the screen ~1.7% bigger than in Figma at 304, so crops lost a few px at the panel edge (15 Dec). */
const PhoneScreen = ({ src, alt, sizes = "(min-width: 1024px) 243px, 198px" }: { src: string; alt: string; sizes?: string }) => (
  // cqw = % of the phone's width (the wrapper is the size container), so corners match Figma at 198 and 243.
  <div className="w-full [container-type:inline-size]">
    <div className="relative rounded-[15.7cqw] border border-line-subtle bg-bezel p-[calc(2.5cqw-1px)]">
      <img
        src={src}
        // Pre-scaled (Lanczos) sizes keep 1px lines of light UIs visible; the browser's own big downscale blurs them away.
        srcSet={`${src.replace(/\.webp$/, "-300.webp")} 300w, ${src.replace(/\.webp$/, "-480.webp")} 480w, ${src.replace(/\.webp$/, "-720.webp")} 720w`}
        sizes={sizes}
        alt={alt}
        loading="lazy"
        className="block aspect-[786/1704] w-full rounded-[13.6cqw] object-cover"
      />
      <span aria-hidden className="absolute left-1/2 top-[4cqw] h-[9cqw] w-[31cqw] -translate-x-1/2 rounded-full bg-bezel" />
    </div>
  </div>
);

function ScreenLabel({ before, after }: { before?: string; after: string }) {
  return (
    <p className="flex flex-col gap-1 text-pretty text-sm">
      {before && (
        <span className="text-content-tertiary line-through">
          <span className="sr-only">Before: </span>
          {before}
        </span>
      )}
      <span className="font-medium text-content-primary">{after}</span>
    </p>
  );
}

function KeyScreens({ group }: { group: GalleryGroup }) {
  const items = group.images.map((src, i) => ({ src, label: group.labels?.[i] }));
  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>
        <BreakAfterColon text={group.caption ?? ""} />
      </h2>
      {/* Desktop: one row, phones share the width (198 with the sidebar open, ~243 collapsed).
          Mobile: a sideways scroll of 198px phones that bleeds to the screen edge. */}
      <ul className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 scroll-px-4 lg:mx-0 lg:snap-none lg:gap-6 lg:overflow-visible lg:px-0">
        {items.map(({ src, label }) => (
          <li key={src} className="relative flex w-[198px] shrink-0 snap-start flex-col gap-3 lg:w-auto lg:min-w-0 lg:flex-1 lg:items-center lg:gap-4">
            <div className="flex w-full flex-col gap-3 lg:max-w-[243px] lg:gap-4">
              <PhoneScreen src={src} alt={label?.after ?? ""} />
              {label && <ScreenLabel before={label.before} after={label.after} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Before → after (Figma: Case — Nava (desktop) · screens A+B) ---------- */

/*
 * Master-detail, like the homepage (11 Dec): on desktop a compact list of all five Before → Now pairs on the left
 * and one screen panel on the right. Hovering (or focusing, clicking) a pair swaps the screen (crossfade). The whole story reads in one
 * screen, and nothing is tied to scrolling.
 * Below lg: static rows, each pair with its own crop (Figma A+B rows).
 * Crop (12 Dec): the phone (304 wide, narrower on tiny screens) is placed by an anchor, so the same rule works in the
 * 400 desktop panel and the 400 mobile crop: "top" = 32 from the panel's top, "bottom" = 32 from its bottom, a number =
 * that point of the phone (0 top … 1 bottom) sits in the panel's middle. Figma: "<case> · screen positions" blocks.
 */
const CROP_H = 400; // below lg: same as the desktop panel (15 Dec), so a crop checked in Figma looks the same on phones
const PANEL_H = 400; // desktop panel
const EDGE = 32;

type Row = { src: string; before: string; after: string; crop: CropAnchor };

function phonePlacement(crop: CropAnchor, height: number): { top: number; shift: string } {
  if (crop === "top") return { top: EDGE, shift: "0%" };
  if (crop === "bottom") return { top: height - EDGE, shift: "-100%" };
  return { top: height / 2, shift: `${-crop * 100}%` };
}

const Crop = ({ row, height, className }: { row: Row; height: number; className?: string }) => {
  const { top, shift } = phonePlacement(row.crop, height);
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-sidebar-bg", className)} style={{ height }}>
      <div className="absolute left-1/2 w-[min(304px,calc(100%-16px))]" style={{ top, transform: `translate(-50%, ${shift})` }}>
        <PhoneScreen src={row.src} alt={row.after} sizes="304px" />
      </div>
    </div>
  );
};

const Pair = ({ row }: { row: Row }) => (
  <span className="flex flex-col gap-1">
    {row.before && (
      <span className="text-sm text-content-tertiary line-through">
        <span className="sr-only">Before: </span>
        {row.before}
      </span>
    )}
    <span className="font-heading text-lead text-content-primary">{row.after}</span>
  </span>
);

function BeforeAfter({ group }: { group: GalleryGroup }) {
  const rows: Row[] = group.images.map((src, i) => ({
    src,
    before: group.labels?.[i]?.before ?? "",
    after: group.labels?.[i]?.after ?? "",
    crop: group.labels?.[i]?.crop ?? "top",
  }));
  const [active, setActive] = useState(0);
  // Hover swaps the screen (Olha, 11 Dec), with a short intent delay: moving the pointer across the list towards
  // the panel must not flip through every pair on the way. The last pair stays shown when the pointer leaves.
  // Focus and click swap at once (keyboard, touch).
  const timer = useRef<number>();
  const hoverTo = (i: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(i), 120);
  };
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>
        <BreakAfterColon text={group.caption ?? ""} />
      </h2>

      {/* Desktop: list + one panel (Figma: Case — Nava (desktop) · screens list). List ↔ panel 32,
          two equal columns, top-aligned (Olha, 14 Dec: the list starts right under the title), pairs 8 apart (title → list 16, like every section). Hover and active are one state (Olha, 11 Dec): title text/primary and a
          1px accent/text-hover line on the left that grows from top to bottom. */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <ul className="flex flex-col gap-2">
          {rows.map((row, i) => (
            <li key={row.src}>
              <button
                type="button"
                aria-pressed={active === i}
                aria-controls="before-after-panel"
                onMouseEnter={() => hoverTo(i)}
                onMouseLeave={cancel}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={cn(
                  "relative w-full px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active !== i && "[&_.font-heading]:text-content-secondary",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 left-0 w-px origin-top bg-brand-text-hover transition-transform duration-200 ease-out motion-reduce:transition-none",
                    active === i ? "scale-y-100" : "scale-y-0",
                  )}
                />
                <Pair row={row} />
              </button>
            </li>
          ))}
        </ul>
        <div id="before-after-panel" className="relative" style={{ height: PANEL_H }}>
          {rows.map((row, i) => (
            <Crop
              key={row.src}
              row={row}
              height={PANEL_H}
              className={cn("absolute inset-0 transition-opacity duration-300", active === i ? "opacity-100" : "pointer-events-none opacity-0")}
            />
          ))}
        </div>
      </div>

      {/* Below lg: static rows */}
      <ul className="flex flex-col lg:hidden">
        {rows.map((row) => (
          // Figma (12 Dec): no dividers; titles Heading/Lead in text/secondary, like the inactive pairs on desktop.
          <li key={row.src} className="flex flex-col gap-4 py-6 first:pt-0 [&_.font-heading]:text-content-secondary">
            <Pair row={row} />
            <Crop row={row} height={CROP_H} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Design system ---------- */

/** Figma: Case / Token row. Row on desktop; Stacked on mobile (hex and role under the name). */
function TokenRow({ hex, name, role }: Token) {
  return (
    <li className="flex items-start gap-3 border-b border-line-subtle py-2.5 lg:items-center">
      <span aria-hidden className="h-6 w-6 shrink-0 rounded-sm border border-line-subtle" style={{ backgroundColor: hex }} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-row lg:items-center lg:gap-3">
        <span className="text-sm font-medium text-content-primary lg:flex-1">{name}</span>
        <span className="flex gap-2 text-xs lg:contents">
          <span className="whitespace-nowrap text-content-tertiary">{hex}</span>
          <span className="text-content-secondary lg:w-60">{role}</span>
        </span>
      </div>
    </li>
  );
}

const TokenGroup = ({ title, tokens }: { title: string; tokens: Token[] }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-2">
    <h3 className={cn(overline, "text-content-tertiary")}>{title}</h3>
    <ul>
      {tokens.map((t) => (
        <TokenRow key={t.name} {...t} />
      ))}
    </ul>
  </div>
);

function DesignSystem({ group }: { group: GalleryGroup }) {
  const [showAll, setShowAll] = useState(false);
  const tokens = group.tokens ?? [];
  const extra = group.extraTokens ?? [];
  const all = [...tokens, ...extra];
  const key = group.keyTokens ? all.filter((t) => group.keyTokens!.includes(t.name)) : all;
  const full = (
    <>
      <TokenGroup title="shadcn/ui roles" tokens={tokens} />
      {extra.length > 0 && <TokenGroup title="Product-specific" tokens={extra} />}
    </>
  );

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h2 className={sectionTitle}>
          <span className="lg:hidden">{group.captionShort ?? group.caption}</span>
          <span className="hidden lg:inline">{group.caption}</span>
        </h2>
        {group.note && (
          <p className="max-w-[760px] text-base text-content-secondary">
            <span className="lg:hidden">{group.noteShort ?? group.note}</span>
            <span className="hidden lg:inline">{group.note}</span>
          </p>
        )}
      </div>

      {/* Desktop: always the full list in two columns */}
      <div className="hidden gap-8 lg:flex">{full}</div>

      {/* Mobile: key tokens first, "Show all" expands both groups */}
      <div className="flex flex-col gap-2 lg:hidden">
        {showAll ? (
          <div className="flex flex-col gap-8">{full}</div>
        ) : (
          <>
            <h3 className={cn(overline, "text-content-tertiary")}>Key tokens</h3>
            <ul>
              {key.map((t) => (
                <TokenRow key={t.name} {...t} />
              ))}
            </ul>
          </>
        )}
        {key.length < all.length && (
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((v) => !v)}
            className="flex w-fit items-center gap-1 rounded-md py-3 text-button-m text-brand-text transition-colors hover:text-brand-text-hover active:text-brand-text-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showAll ? "Show less" : `Show all ${all.length} tokens`}
            <ChevronDown className={cn("h-4 w-4 transition-transform motion-reduce:transition-none", showAll && "rotate-180")} aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}

/* ---------- More cases ---------- */

/** Case card (Figma: Case card). Cover pinned to the top at 2:1, name and type below; the whole card is the link.
 * States: Default border/subtle, no fill · Hover border/default + arrow · Pressed state/pressed + arrow · Focus ring + arrow. */
function CaseCard({ id }: { id: string }) {
  const c = SIDEBAR_CASES.find((x) => x.id === id)!;
  const p = projects.find((x) => x.id === id)!;
  return (
    <Link
      to={`/project/${id}`}
      className="group flex flex-1 flex-col overflow-hidden rounded-lg border border-line-subtle transition-colors state-press hover:border-line active:border-line-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative block aspect-[2/1] overflow-hidden">
        <img
          src={p.cover}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 top-0 h-auto w-full"
        />
      </span>
      <span className="flex items-center px-3 py-2">
        <span className="flex min-w-0 flex-1 flex-col">
          <span translate="no" className="text-sm font-medium text-content-primary">{p.title}</span>
          <span className="line-clamp-2 text-xs text-content-tertiary">{c.subtitle}</span>
        </span>
        {/* Hint only (Figma: Footer > Icon/ArrowRight): shows on hover, keyboard focus and press, sliding in from the left (.arrow-reveal). Space stays reserved, so the text never reflows. */}
        <ArrowRight
          aria-hidden
          className="arrow-reveal h-4 w-4 shrink-0 text-content-tertiary"
        />
      </span>
    </Link>
  );
}

/** The next two cases in sidebar order, wrapping around: Nava → My Daily, Book&Bite; Book&Bite → Nava, My Daily. */
function MoreCases({ id }: { id: string }) {
  const i = SIDEBAR_CASES.findIndex((c) => c.id === id);
  const n = SIDEBAR_CASES.length;
  if (i < 0 || n < 2) return null;
  const more = [1, 2].filter((k) => k < n).map((k) => SIDEBAR_CASES[(i + k) % n]);
  return (
    // Full-bleed line: cancels the article padding so it runs from the sidebar to the window edge.
    <section
      aria-labelledby="more-cases"
      className="-mx-4 flex flex-col gap-4 border-t border-line px-4 pt-12 lg:-mx-8 lg:px-8 lg:pt-16"
    >
      <h2 id="more-cases" className={sectionTitle}>
        More cases
      </h2>
      <div className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        {more.map((c) => (
          <CaseCard key={c.id} id={c.id} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Page ---------- */

export default function CasePage({ project }: { project: Project }) {
  useTitle(project.title);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [project.id]);

  const screens = project.gallery?.find((g) => g.labels?.length);
  const tokens = project.gallery?.find((g) => g.kind === "tokens");

  return (
    <article className="flex flex-col gap-12 px-4 pb-12 pt-5 lg:gap-16 lg:px-8 lg:pb-16 lg:pt-8">
      <div className="flex flex-col gap-12 lg:gap-8">
        <CaseHeader project={project} />
        <img
          src={project.cover}
          alt={`${project.title} cover`}
          className="aspect-[1920/1500] w-full rounded-lg border border-line-subtle object-cover"
        />
      </div>
      <Overview project={project} />
      <KeyDecisions decisions={project.decisions} />
      {project.flow && <Flow src={project.flow} title={project.flowCaption ?? "User flow"} />}
      {screens && (screens.labels?.some((l) => l.crop !== undefined) ? <BeforeAfter group={screens} /> : <KeyScreens group={screens} />)}
      {tokens && <DesignSystem group={tokens} />}
      <MoreCases id={project.id} />
    </article>
  );
}
