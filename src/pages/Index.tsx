import { useState } from "react";
import { Link, NavLink, Navigate, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeIn } from "@/lib/imgFade";
import { projects, type Project } from "@/data/projects";
import { DEFAULT_CASE, MORE_LINKS, SIDEBAR_CASES } from "@/data/site";
import { useCaseNavigation } from "@/components/shell/useCaseNavigation";
import { CaseTile } from "@/components/shell/parts";
import { OpenCaseLink, StatusCard, TagList, keepAI } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";

/** Old one-page anchors now have their own pages (links to /#ai-workflow went out in cover letters). */
const OLD_ANCHORS: Record<string, string> = {
  "ai-workflow": "/ai-workflow",
  about: "/about",
  contact: "/about",
  monsters: "/illustrations",
  illustrations: "/illustrations",
};

// Two lines on desktop, so the left side matches the three-line status card; one flowing line on mobile.
const LAST_ROLE = "Last role: UX/UI Designer, 2 AI SaaS products for a German company";

const CASES = SIDEBAR_CASES.map((c) => ({ ...c, project: projects.find((p) => p.id === c.id)! }));

/** Cover crop as in Figma: full width, pinned to the top, only the bottom is cut (equal margins around the background title). */
const coverImg = "h-full w-full object-cover object-top";
/**
 * Desktop cover: fit the width, pinned to the top. A wider box crops the bottom; a narrower (taller) box shows
 * the cover's own bottom colour under the image (coverScrim), so the art is never cropped at the sides.
 */
const coverFitWidth = "absolute inset-x-0 top-0 h-auto w-full";
/**
 * Wide art (2880×1200, 2.4:1) is shown from a 2:1 box. It fills the box, pinned to the top: between 2:1 and 2.4:1
 * it loses up to ~8% at each side (the titles keep 13% margins), above 2.4:1 only the bottom is cut. Fitting the
 * width instead left a band of plain colour under the art with a hard edge (16 Dec).
 */
const coverWideFill = "absolute inset-0 h-full w-full object-cover object-top";
/** Wide art next to each cover: /projects/Nava/cover.webp → /projects/Nava/cover-wide.webp */
const coverWide = (cover: string) => cover.replace(/\.webp$/, "-wide.webp");
/** Bottom gradient in the cover's own colour, eased so there is no solid band: solid only at the very bottom edge. */
const scrim = (hex: string) => `linear-gradient(to bottom, ${hex}00 0%, ${hex}40 35%, ${hex}a6 70%, ${hex}e6 90%, ${hex} 100%)`;

const Intro = ({ small }: { small?: boolean }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-3">
    <p className={cn("text-content-secondary", small ? "text-xs" : "text-sm")}>
      {LAST_ROLE}
    </p>
    <h1 className="text-pretty font-heading text-lead text-content-primary">
      {/* Two clauses, one per line when there is room; "dev-ready" never splits at its hyphen. */}
      Product design for mobile and web,
      <br className="hidden xl:inline" /> from user flows to a <span className="whitespace-nowrap">dev-ready</span> design system.
    </h1>
  </div>
);

const SectionLabel = ({ children }: { children: string }) => (
  <h2 className="pl-2 font-body text-overline uppercase text-content-tertiary">{children}</h2>
);

/** Desktop master-detail: the sidebar case list picks the preview (?case=…); the intro and status stay. */
function DesktopHome({ project }: { project: Project }) {
  return (
    <div className="hidden min-h-screen flex-col gap-6 p-8 lg:flex lg:h-screen">
      <header className="flex items-start gap-2.5">
        <Intro />
        <StatusCard className="shrink-0" />
      </header>

      {/*
        Cover with the case title, tags and Open case laid on its bottom, so the case reads as one block
        apart from the site header above. All covers stay mounted, so a click swaps instantly.
        The gradient takes its colour from the bottom of each cover (projects.ts coverScrim).
      */}
      <div className="cover-box relative min-h-[320px] flex-1 overflow-hidden rounded-lg border border-line">
        <Link to={`/project/${project.id}`} tabIndex={-1} aria-hidden className="absolute inset-0">
          {CASES.map(({ id, project: p }) => (
            <div
              key={id}
              className={cn(
                "absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none",
                id === project.id ? "opacity-100" : "opacity-0",
              )}
              style={{ backgroundColor: p.coverScrim ?? "#0f1016" }}
            >
              {/* Fade in on load over the cover's own bottom colour (.img-fade), so the art doesn't pop in. */}
              <img src={p.cover} alt="" {...fadeIn} className={cn(coverFitWidth, "cover-narrow img-fade")} />
              <img src={coverWide(p.cover)} alt="" {...fadeIn} className={cn(coverWideFill, "cover-wide img-fade")} />
              <span
                className="absolute inset-x-0 bottom-0 h-[180px]"
                style={{ backgroundImage: scrim(p.coverScrim ?? "#0f1016") }}
              />
            </div>
          ))}
        </Link>

        <div className="pointer-events-none absolute inset-x-6 bottom-6 flex items-end justify-between gap-6">
          <div className="pointer-events-auto flex min-w-0 flex-col gap-2">
            <h2 translate="no" className={cn("font-heading text-title", project.coverTitleDark ? "text-canvas" : "text-content-primary")}>
              <Link to={`/project/${project.id}`} className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {project.title}
              </Link>
            </h2>
            <TagList tags={project.tags} />
          </div>
          <OpenCaseLink id={project.id} className="pointer-events-auto shrink-0" />
        </div>
      </div>
    </div>
  );
}

/** Figma: Mobile / Case accordion. One case open at a time; tap toggles. */
function CaseAccordion({
  id,
  logo,
  subtitle,
  project,
  open,
  onToggle,
}: (typeof CASES)[number] & { open: boolean; onToggle: () => void }) {
  const panelId = `case-panel-${id}`;
  return (
    <li
      className={cn(
        "flex flex-col rounded-lg border p-2 transition-colors duration-200",
        open ? "border-line bg-sidebar-bg" : "border-transparent",
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="state-press -m-2 flex items-center gap-3 rounded-lg p-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CaseTile logo={logo} size={40} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span translate="no" className="text-sm font-medium text-content-primary">{project.title}</span>
          <span className="line-clamp-2 text-xs text-content-tertiary">{subtitle}</span>
        </span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-content-tertiary transition-transform motion-reduce:transition-none", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {/*
        The panel opens and closes by its height: grid rows 0fr ↔ 1fr, 200 ms on the site easing (Base, Figma Motion table).
        The 12 gap above the cover is padding inside the panel, so it grows with it. Closed panels stay mounted
        but inert: out of the tab order and hidden from screen readers. Children never shrink, so a half-open panel
        clips from the bottom instead of squashing the cover (iPhone video, 17 Dec). Reduced motion: instant (global rule).
      */}
      <div
        id={panelId}
        {...(!open && { inert: "" })}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        {/* 4 px of room inside the clip (pulled back with negative margins, layout unchanged): the Open case focus ring
            (2 + offset 2) was cut at the sides and bottom (17 Dec). */}
        <div className="-mx-1 -mb-1 flex min-h-0 flex-col gap-3 overflow-hidden px-1 pb-1 [&>*]:shrink-0">
          <Link to={`/project/${id}`} tabIndex={-1} aria-hidden className="mt-3 block aspect-[5/3] overflow-hidden rounded-md">
            <img src={project.cover} alt="" loading="lazy" {...fadeIn} className={cn(coverImg, "img-fade")} />
          </Link>
          <TagList tags={project.tags} className="pb-1" />
          <OpenCaseLink id={id} className="w-full" />
        </div>
      </div>
    </li>
  );
}

/**
 * Which case starts open: a shared ?case= link always opens its case; otherwise phones open the first case
 * (the only visual on the first screen), tablets (640+) start with all closed so the list reads as a list.
 */
function initialOpenCase(sharedCase: string | null, fallback: string) {
  if (sharedCase) return sharedCase;
  return window.matchMedia("(min-width: 640px)").matches ? null : fallback;
}

function MobileHome({ sharedCase, fallback }: { sharedCase: string | null; fallback: string }) {
  const [openId, setOpenId] = useState<string | null>(() => initialOpenCase(sharedCase, fallback));

  return (
    <div className="flex flex-col gap-8 px-4 pb-8 pt-6 lg:hidden">
      <Intro small />
      <StatusCard />

      <section className="flex flex-col gap-2">
        <SectionLabel>Cases</SectionLabel>
        <ul className="flex flex-col gap-2">
          {CASES.map((c) => (
            <CaseAccordion key={c.id} {...c} open={openId === c.id} onToggle={() => setOpenId((o) => (o === c.id ? null : c.id))} />
          ))}
        </ul>
      </section>

      <nav aria-label="More" className="flex flex-col gap-2">
        <SectionLabel>More</SectionLabel>
        <ul className="flex flex-col gap-2">
          {MORE_LINKS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className="flex items-center gap-4 rounded-md py-2 pl-3 pr-2 text-sm text-content-primary transition-colors state-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-6 w-8 shrink-0 items-center justify-center">
                  <Icon className="h-5 w-5 text-content-secondary" aria-hidden />
                </span>
                {keepAI(label)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

const Index = () => {
  useTitle();
  const { activeCase } = useCaseNavigation();
  const [searchParams] = useSearchParams();

  const anchor = decodeURIComponent(window.location.hash.slice(1));
  if (OLD_ANCHORS[anchor]) return <Navigate to={OLD_ANCHORS[anchor]} replace />;

  // An unknown ?case= falls back to the default case.
  const current = CASES.find((c) => c.id === activeCase) ?? CASES.find((c) => c.id === DEFAULT_CASE)!;

  return (
    <>
      <DesktopHome project={current.project} />
      <MobileHome sharedCase={searchParams.has("case") ? current.id : null} fallback={current.id} />
    </>
  );
};

export default Index;
