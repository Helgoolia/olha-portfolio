import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronsLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeIn } from "@/lib/imgFade";
import type { ComparePair, CropAnchor, GalleryGroup, Project, Shot, Testing } from "@/data/projects";
import { projects } from "@/data/projects";
import { SIDEBAR_CASES } from "@/data/site";
import { TagList, keepAI, primaryButton, secondaryButton } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";

/*
 * New case page (Figma: Case — Nava desktop / mobile 390).
 * Structure: header → cover → Problem/Solution(/Result) + facts → [overview pair] → Key decisions → flow → [What testing changed → Next]
 * → key screens ([inside the Mobile concept part]) → design system → More cases. Brackets: My Daily web first (Figma 557:3244, 16 Dec).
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
  // My Daily: the Behance case is the old mobile concept, so its button lives in the Mobile concept part.
  const behance = project.behance && !project.mobileConcept && (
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
        className="-ml-2.5 flex h-10 w-fit items-center gap-2 rounded-md pl-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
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
    ["Status", project.status],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <dl className="flex flex-col gap-4 rounded-lg border border-line p-4 lg:w-80 lg:shrink-0 lg:gap-5 lg:p-5">
      {facts.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="text-xs text-content-tertiary">{label}</dt>
          <dd className="text-sm text-content-primary">
            {/* "\n" in a value = a line break on desktop only (Figma: Scope breaks after "Claude,"). */}
            {value.split("\n").map((part, i) => (
              <span key={i}>
                {i > 0 && (
                  <>
                    {" "}
                    <br className="hidden lg:inline" />
                  </>
                )}
                {part}
              </span>
            ))}
          </dd>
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
        {project.result && <Prose label="Result">{project.result}</Prose>}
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
      {/* Chrome and Firefox put a sideways scroller in the Tab order (arrow keys scroll it): give it a name and the site's
          focus ring instead of the browser's white outline (17 Dec). */}
      <div
        role="region"
        aria-label={`${title}, scrolls sideways`}
        className="scrollbar-none overflow-x-auto rounded-lg bg-sidebar-bg p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:overflow-visible lg:px-6 lg:py-8"
      >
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
const PhoneScreen = ({ src, alt, sizes = "(min-width: 1024px) 243px, 198px", fade = false }: { src: string; alt: string; sizes?: string; fade?: boolean }) => (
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
        {...(fade ? fadeIn : {})}
        className={cn("block aspect-[786/1704] w-full rounded-[13.6cqw] object-cover", fade && "img-fade")}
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

const Crop = ({ row, height, className, fade }: { row: Row; height: number; className?: string; fade?: boolean }) => {
  const { top, shift } = phonePlacement(row.crop, height);
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-sidebar-bg", className)} style={{ height }}>
      <div className="absolute left-1/2 w-[min(304px,calc(100%-16px))]" style={{ top, transform: `translate(-50%, ${shift})` }}>
        <PhoneScreen src={row.src} alt={row.after} sizes="304px" fade={fade} />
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

function BeforeAfter({ group, level = 2 }: { group: GalleryGroup; level?: 2 | 3 }) {
  const Heading = level === 3 ? "h3" : "h2";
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
      <Heading className={sectionTitle}>
        <BreakAfterColon text={group.caption ?? ""} />
      </Heading>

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
              fade
              className={cn("absolute inset-0 transition-opacity duration-300", active === i ? "opacity-100" : "pointer-events-none opacity-0")}
            />
          ))}
        </div>
      </div>

      {/* Below lg: static rows */}
      <ul className="flex flex-col lg:hidden">
        {rows.map((row) => (
          // Figma (12 Dec): no dividers; titles Heading/Lead in text/secondary, like the inactive pairs on desktop.
          // 20 above and below each screen (16 Dec, was 24): 40 between screens, as between the testing changes.
          <li key={row.src} className="flex flex-col gap-4 py-5 first:pt-0 [&_.font-heading]:text-content-secondary">
            <Pair row={row} />
            <Crop row={row} height={CROP_H} fade />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Compare (Figma: Case / Compare, 16 Dec) ---------- */

/*
 * One panel (bg/sidebar, padding 16 → 32 on desktop, labels inside, nothing under it). Both labels text/secondary (16 Dec).
 * slider: one stage, the line starts at `position`; the whole stage is the drag area (click jumps the line), a range input
 *         gives the keyboard arrows (5%) and Home/End. On touch, a horizontal swipe drags and a vertical one scrolls the page.
 * screens: two 16:10 pictures side by side (stacked on phones). phones: two phones (stacked crops on phones, like key screens).
 * Pictures keep 16:10 at every width (16 Dec): the panel grows in height instead of letterboxing.
 */

/** Slider screens: 2880 originals + 1440 for phones and 1x screens. */
const screenSrcSet = (src: string) => `${src.replace(/\.webp$/, "-1440.webp")} 1440w, ${src} 2880w`;

function Slider({ pair, title }: { pair: ComparePair; title: string }) {
  const [pos, setPos] = useState(pair.position ?? 50);
  // A jump (click, tap, keyboard) glides 200ms; while dragging the line follows the pointer with no delay.
  const [glide, setGlide] = useState(false);
  // Literal class names (Tailwind only generates classes it can read in the source).
  const glideCls = (prop: "left" | "clip-path") =>
    glide && (prop === "left" ? "transition-[left] duration-200 motion-reduce:transition-none" : "transition-[clip-path] duration-200 motion-reduce:transition-none");
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; moved: boolean } | null>(null);
  const moveTo = (clientX: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const shot = (s: Shot, side: "before" | "after") => (
    <img
      src={s.src.replace(/\.webp$/, "-1440.webp")}
      srcSet={screenSrcSet(s.src)}
      sizes="(min-width: 1024px) 1248px, 100vw"
      alt={`${s.label}: ${title}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      {...fadeIn}
      className={cn("img-fade absolute inset-0 h-full w-full object-cover", side === "before" && "pointer-events-none")}
    />
  );

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <div className="flex justify-between text-xs">
        <span className="text-content-secondary">{pair.before.label}</span>
        <span className="text-content-secondary">{pair.after.label}</span>
      </div>
      <div
        ref={stage}
        className="group relative aspect-[16/10] cursor-ew-resize touch-pan-y select-none"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = { id: e.pointerId, x: e.clientX, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
          // Mouse and pen jump at once; a finger waits to see if this is a swipe or a tap (a vertical swipe scrolls the page).
          if (e.pointerType !== "touch") {
            setGlide(true);
            moveTo(e.clientX);
          }
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          if (Math.abs(e.clientX - d.x) > 3) d.moved = true;
          if (d.moved) {
            setGlide(false);
            moveTo(e.clientX);
          }
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d && e.pointerType === "touch" && !d.moved) {
            setGlide(true); // tap jumps the line
            moveTo(e.clientX);
          }
          drag.current = null;
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        {/* Only the pictures are clipped: the line and the handle may reach into the panel padding at 0% and 100%,
            so the handle always stays whole and on the line (16 Dec). */}
        <div className="absolute inset-0 overflow-hidden rounded-md">
          {shot(pair.after, "after")}
          <div className={cn("absolute inset-0", glideCls("clip-path"))} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            {shot(pair.before, "before")}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(pos)}
          onChange={(e) => {
            setGlide(true);
            setPos(Number(e.target.value));
          }}
          aria-label={`${pair.before.label} and ${pair.after.label}: move the line to compare`}
          aria-valuetext={`${Math.round(pos)}% ${pair.before.label.toLowerCase()}`}
          onFocus={(e) => {
            // Keyboard focus shows the whole pair, not just its top edge. The 1 px input sat at the stage's top-left, so
            // Tab scrolled only that pixel into view and the handle stayed below the fold (Olha's video, 17 Dec).
            // Fits on screen → nearest; taller than the free space → centered, so the handle row is in view.
            if (!e.currentTarget.matches(":focus-visible") || !stage.current) return;
            const r = stage.current.getBoundingClientRect();
            const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            if (r.top >= top && r.bottom <= window.innerHeight) return;
            stage.current.scrollIntoView({ block: r.height <= window.innerHeight - top ? "nearest" : "center" });
          }}
          style={{ left: `${pos}%` }}
          className="peer sr-only top-1/2"
        />
        {/* Line + handle (Figma: Case / Compare handle): light like the line, dark icon, soft shadow (16 Dec). */}
        <span
          aria-hidden
          className={cn("pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-content-primary", glideCls("left"))}
          style={{ left: `${pos}%` }}
        />
        {/* States as in Figma (Case / Compare handle). Hover = the pointer is on the handle itself (over the rest of the
            picture it stays Default, so the hover is visible); Pressed = dragging from anywhere on the stage: white, the
            shadow comes closer (16 Dec: a grey pressed handle looked dim during the whole drag). The handle takes no
            clicks of its own: pointer events bubble to the stage, which does the dragging. */}
        <span
          aria-hidden
          style={{ left: `${pos}%` }}
          className={cn(
            "absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-content-primary text-canvas shadow-[0_2px_8px_rgba(0,0,0,0.5)] hover:bg-white hover:shadow-[0_4px_14px_rgba(0,0,0,0.6)] group-active:bg-white group-active:shadow-[0_1px_4px_rgba(0,0,0,0.5)] peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-sidebar-bg",
            glide ? "transition-[left,background-color,box-shadow] duration-200 motion-reduce:transition-none" : "transition-[background-color,box-shadow]",
          )}
        >
          <ChevronsLeftRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

function SideBySide({ pair }: { pair: ComparePair }) {
  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:gap-8">
      {[pair.before, pair.after].map((s, i) => (
        <figure key={s.src} className="flex flex-col gap-3 lg:gap-4">
          <figcaption className={"text-xs text-content-secondary"}>{keepAI(s.label)}</figcaption>
          <img src={s.src} alt="" loading="lazy" decoding="async" {...fadeIn} className="img-fade block aspect-[16/10] w-full rounded-md object-cover" />
        </figure>
      ))}
    </div>
  );
}

function Phones({ pair, title }: { pair: ComparePair; title: string }) {
  const shots = [pair.before, pair.after];
  return (
    <>
      {/* Desktop: two phones, labels centered over each */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:gap-4">
        {shots.map((s, i) => (
          <div key={s.src} className="flex flex-col items-center gap-4">
            <span className={"text-xs text-content-secondary"}>{s.label}</span>
            <div className="w-[272px]">
              <PhoneScreen src={s.src} alt={`${s.label}: ${title}`} sizes="272px" fade />
            </div>
          </div>
        ))}
      </div>
      {/* Phones: stacked crops, 260 high, centred on the message (Figma 16 Dec: no tall empty screen) */}
      <div className="flex flex-col gap-6 lg:hidden">
        {shots.map((s, i) => (
          <div key={s.src} className="flex flex-col gap-3">
            <span className={"text-xs text-content-secondary"}>{s.label}</span>
            <Crop row={{ src: s.src, before: "", after: `${s.label}: ${title}`, crop: 0.5 }} height={260} fade />
          </div>
        ))}
      </div>
    </>
  );
}

function Compare({ pair, title }: { pair: ComparePair; title: string }) {
  return (
    <div className="rounded-lg bg-sidebar-bg p-4 lg:p-8">
      {pair.kind === "slider" && <Slider pair={pair} title={title} />}
      {pair.kind === "screens" && <SideBySide pair={pair} />}
      {pair.kind === "phones" && <Phones pair={pair} title={title} />}
    </div>
  );
}

/* ---------- What testing changed ---------- */

/** Hyphenated words never break at the hyphen ("desktop-" / "only"): each one is kept on one line. */
const noHyphenBreak = (text: string) =>
  text.split(/(\S*-\S*)/).map((part, i) =>
    part.includes("-") ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );

function TestingSection({ testing }: { testing: Testing }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>What testing changed</h2>
      {/* Setup panel: 4 columns on desktop, 2 on phones */}
      <dl className="grid grid-cols-2 gap-4 rounded-lg border border-line p-4 lg:grid-cols-4 lg:gap-5 lg:p-5">
        {testing.setup.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <dt className="text-xs text-content-tertiary">{label}</dt>
            <dd className="text-pretty text-sm text-content-primary">{value}</dd>
          </div>
        ))}
      </dl>
      {/* Changes 40 apart (no section rhythm of 64 here: they are one list). Rail like the AI page: number + a line down
          to the end of the text. Text above the visual, labels inside the panel, nothing under it. */}
      <ol className="flex flex-col gap-10 py-6">
        {testing.changes.map((c, i) => (
          <li key={c.title} className="flex flex-col gap-4">
            <div className="flex gap-4">
              <div aria-hidden className="flex flex-col items-center gap-2">
                <span className="text-base font-semibold text-brand-text">{String(i + 1).padStart(2, "0")}</span>
                <span className="w-px flex-1 bg-line" />
              </div>
              <div className="flex max-w-[720px] flex-col gap-1">
                <h3 className="text-pretty font-heading text-lead text-content-primary">{noHyphenBreak(c.title)}</h3>
                <p className="text-pretty text-base text-content-secondary">{c.text}</p>
              </div>
            </div>
            <Compare pair={c.compare} title={c.title} />
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-4">
        <h3 className="font-heading text-lead text-content-primary">Also learned</h3>
        <ul className="flex flex-col gap-6">
          {testing.alsoLearned.map((t) => (
            <li key={t} className="flex">
              {/* 6px accent dot in a 24 column, centred on the first line */}
              <span aria-hidden className="flex h-6 w-6 shrink-0 items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-text" />
              </span>
              <p className="max-w-[720px] text-pretty text-base text-content-secondary">{t}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Next({ title, text }: { title: string; text: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={sectionTitle}>{title}</h2>
      <p className="max-w-[720px] text-pretty text-base text-content-secondary">{text}</p>
    </section>
  );
}

/* ---------- Mobile concept part ---------- */

/** A part of its own under a full-bleed line (like More cases): title as big as the page title, lead, the Behance case,
 *  then its key screens. Desktop: the button sits right, bottom-aligned; phones: under the lead, 24 apart. */
function MobileConcept({ project, screens }: { project: Project; screens?: GalleryGroup }) {
  return (
    <section
      aria-labelledby="mobile-concept"
      className="-mx-4 flex flex-col gap-8 border-t border-line px-4 pt-12 lg:-mx-8 lg:px-8 lg:pt-16"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        <div className="flex max-w-[720px] flex-col gap-4">
          <h2 id="mobile-concept" className="font-heading text-page text-content-primary">
            Mobile concept
          </h2>
          <p className="text-pretty text-base text-content-secondary">
            {/* Second sentence on its own line from xl (Figma); below that the text wraps naturally. */}
            {project.mobileConcept?.lead.split("\n").map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <><br className="hidden xl:inline" /> </>}
                {line}
              </Fragment>
            ))}
          </p>
        </div>
        {project.behance && (
          <a
            href={project.behance}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(secondaryButton, "mt-2 w-fit lg:mt-0 lg:shrink-0")}
          >
            Full case on Behance
            <ArrowUpRight className="arrow-nudge-ne h-4 w-4" aria-hidden />
          </a>
        )}
      </div>
      {screens && <BeforeAfter group={screens} level={3} />}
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
  const reveal = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const tokens = group.tokens ?? [];
  const extra = group.extraTokens ?? [];
  const total = tokens.length + extra.length;
  const shown = Math.min(group.collapsedCount ?? total, tokens.length);
  const full = (
    <>
      <TokenGroup title="shadcn/ui roles" tokens={tokens} />
      {extra.length > 0 && <TokenGroup title="Product-specific" tokens={extra} />}
    </>
  );

  /*
   * "Show less" sits under the long list. While the list closes, keep the button where the finger is: if the closing
   * part is (partly) above the top of the screen, the page scrolls up by exactly what the list loses, frame by frame.
   * Otherwise the button and the whole context would fly ~600 px up (iPhone video, 17 Dec).
   */
  const collapse = () => {
    const el = reveal.current;
    const btn = toggle.current;
    setShowAll(false);
    if (!el || !btn) return;
    const h0 = el.offsetHeight;
    const y0 = window.scrollY;
    if (btn.getBoundingClientRect().top - h0 > 80) return; // the list's top stays on screen: nothing to keep
    const end = performance.now() + 260;
    const step = () => {
      // "instant": the site sets scroll-behavior: smooth, which would make every step lag behind the list.
      window.scrollTo({ top: y0 - (h0 - el.offsetHeight), behavior: "instant" });
      if (performance.now() < end) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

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

      {/*
        Mobile (Figma: Case — Nava (mobile 390) and "· Design system expanded", 17 Dec): the same two groups as on desktop.
        Collapsed = the first rows of shadcn/ui roles; "Show all" continues the list under them (nothing above changes),
        opening by height like the case accordion: grid rows 0fr ↔ 1fr, 200 ms. Closed part stays mounted but inert.
      */}
      <div className="flex flex-col gap-2 lg:hidden">
        <h3 className={cn(overline, "text-content-tertiary")}>shadcn/ui roles</h3>
        <ul>
          {tokens.slice(0, shown).map((t) => (
            <TokenRow key={t.name} {...t} />
          ))}
        </ul>
        {shown < total && (
          <>
            <div
              ref={reveal}
              {...(!showAll && { inert: "" })}
              className={cn(
                "-mt-2 grid transition-[grid-template-rows,opacity] duration-200",
                showAll ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="flex min-h-0 flex-col gap-8 overflow-hidden [&>*]:shrink-0">
                <ul>
                  {tokens.slice(shown).map((t) => (
                    <TokenRow key={t.name} {...t} />
                  ))}
                </ul>
                {extra.length > 0 && <TokenGroup title="Product-specific" tokens={extra} />}
              </div>
            </div>
            <button
              ref={toggle}
              type="button"
              aria-expanded={showAll}
              onClick={() => (showAll ? collapse() : setShowAll(true))}
              className="-mx-2 flex w-fit items-center gap-1 rounded-md px-2 py-3 text-button-m text-brand-text transition-colors hover:text-brand-text-hover active:text-brand-text-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showAll ? "Show less" : `Show all ${total} tokens`}
              <ChevronDown className={cn("h-4 w-4 transition-transform motion-reduce:transition-none", showAll && "rotate-180")} aria-hidden />
            </button>
          </>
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
          {...fadeIn}
          className="img-fade absolute inset-x-0 top-0 h-auto w-full"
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
          {...fadeIn}
          className="img-fade aspect-[1920/1500] w-full rounded-lg border border-line-subtle object-cover"
        />
      </div>
      <Overview project={project} />
      {project.overviewPair && <Compare pair={project.overviewPair} title={project.title} />}
      <KeyDecisions decisions={project.decisions} />
      {project.flow && <Flow src={project.flow} title={project.flowCaption ?? "User flow"} />}
      {project.testing && <TestingSection testing={project.testing} />}
      {project.next && <Next {...project.next} />}
      {project.mobileConcept ? (
        <MobileConcept project={project} screens={screens} />
      ) : (
        screens && (screens.labels?.some((l) => l.crop !== undefined) ? <BeforeAfter group={screens} /> : <KeyScreens group={screens} />)
      )}
      {tokens && <DesignSystem group={tokens} />}
      <MoreCases id={project.id} />
    </article>
  );
}
