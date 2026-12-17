import { keepAI } from "@/components/site/primitives";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeIn } from "@/lib/imgFade";
import { AI_SHOT } from "@/lib/preloadImages";
import { ToolLogos } from "@/components/site/ToolLogos";
import { useTitle } from "@/hooks/useTitle";

/* Figma: More — How I work with AI (desktop / mobile 390). */

const STEPS = [
  { n: "01", title: "I define the problem", text: "Goals, scope and constraints, set before anything is generated." },
  { n: "02", title: "AI drafts and builds", text: "Flows, copy and Figma components, and code as pull requests." },
  { n: "03", title: "I review and refine", text: "I check every frame and change, send back edits, and approve what ships." },
];

const CARDS = [
  {
    title: "Flows and copy",
    tools: "Claude",
    text: "I explore user flows, edge cases, empty and error states, and UI copy with Claude. Product logic and final wording are mine.",
  },
  {
    title: "Production in Figma",
    tools: "Claude · Figma",
    text: "Claude builds frames, components, variables and prototypes in Figma. I set the structure, layout and type, and review every step. This site's design system was made this way.",
  },
  {
    title: "Design to working product",
    tools: "Claude Code · GitHub · Vercel",
    text: "My Daily is designed and built with Claude. Changes come as pull requests; I test each preview in the browser, then merge. Version\u00a01 is live, tested with 4\u00a0people and in my daily use. Version\u00a02 is in design.",
    // ?t=portfolio tags visits from this site in Clarity.
    link: { label: "Open My Daily", href: "https://my-daily-black.vercel.app/?t=portfolio" },
  },
];

/** Mobile: one 40px tap target back to the homepage (desktop uses the sidebar). */
export const BackHome = () => (
  <Link
    to="/"
    className="-ml-2.5 flex h-10 w-fit items-center gap-2 rounded-md pl-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
  >
    <ArrowLeft className="h-4 w-4" aria-hidden />
    Home
  </Link>
);

const groupLabel = "font-body text-overline uppercase text-content-tertiary";

export default function AiWorkflowPage() {
  useTitle("How I work with AI");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className="flex flex-col gap-10 px-4 pb-12 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      {/* Same pattern as the Illustrations header: title + lead on the left, overline + element on the right, bottom-aligned */}
      <header className="flex flex-col gap-4">
        <BackHome />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <h1 className="font-heading text-page text-content-primary">{keepAI("How I work with AI")}</h1>
            <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
              AI is part of every stage of my process.
              <br className="hidden md:inline" /> I{"\u00a0"}make the decisions, and AI speeds up the execution.
            </p>
          </div>
          {/* Desktop: tools fill the right side of the header */}
          <div className="hidden shrink-0 flex-col items-end gap-3 lg:flex">
            <p className={groupLabel} aria-hidden>
              Tools
            </p>
            <ToolLogos className="flex gap-2" />
          </div>
        </div>
      </header>

      {/* Size container: columns switch on the content width (it changes with the sidebar), not the window */}
      <div className="flex flex-col gap-10 [container-type:inline-size]">
        {/* Two labelled groups, 40 apart, so the 3 steps and 3 cards don't read as pairs */}
        {/* Below lg: tools are their own group, like Process and Where I use AI */}
        <section aria-labelledby="ai-stack" className="flex flex-col gap-3 lg:hidden">
          <h2 id="ai-stack" className={groupLabel}>
            Tools
          </h2>
          <ToolLogos className="flex gap-2" />
        </section>

        <section aria-labelledby="ai-process" className="flex flex-col gap-3">
          <h2 id="ai-process" className={groupLabel}>
            Process
          </h2>
          {/*
            Steps (stepper) + screenshot of a real PR: two equal columns from 720 px of content, stacked below.
            Row height comes from the steps; the screenshot window fits the image to its width, pins it to the top
            and crops only the bottom, so the PR title never gets cut at any width.
          */}
          <div className="grid gap-4 [@container(min-width:720px)]:grid-cols-2">
            <ol className="flex flex-col rounded-lg border border-line bg-surface p-4 lg:p-5">
              {STEPS.map((s, i) => {
                const last = i === STEPS.length - 1;
                return (
                  <li key={s.n} className={cn("flex gap-4", !last && "pb-2")}>
                    {/* Rail: number + a line down to the next number */}
                    <div className="flex w-6 shrink-0 flex-col items-center gap-2">
                      <span className="text-base font-medium text-brand-text">{s.n}</span>
                      {!last && <span className="w-px flex-1 bg-line" aria-hidden />}
                    </div>
                    <div className={cn("flex min-w-0 flex-col gap-2 pt-0.5", !last && "pb-4")}>
                      <h3 className="font-body text-sm font-medium text-content-primary">{s.title}</h3>
                      <p className="text-pretty text-sm text-content-secondary">{s.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <figure className="flex rounded-lg border border-line bg-surface p-4 lg:p-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-canvas [@container(min-width:720px)]:aspect-auto">
                <img
                  src={AI_SHOT.src}
                  srcSet={AI_SHOT.srcSet}
                  sizes={AI_SHOT.sizes}
                  width={1952}
                  height={1224}
                  loading="eager"
                  {...{ fetchpriority: "high" }} /* React 18 drops the camelCase prop */
                  alt="A pull request for this site on GitHub: commits by Claude, merged by me after reviewing each preview."
                  {...fadeIn}
                  className="img-fade absolute inset-x-0 top-0 w-full"
                />
                {/* Fade: the list goes on below, the cut looks intended */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-canvas/0 to-canvas" aria-hidden />
              </div>
            </figure>
          </div>
        </section>

        <section aria-labelledby="ai-tools" className="flex flex-col gap-3">
          <h2 id="ai-tools" className={groupLabel}>
            Where I use AI
          </h2>
          {/* Tools: border-only cards, three columns from 900 px of content (below that they get too narrow) */}
          <ul className="flex flex-col gap-4 [@container(min-width:900px)]:flex-row">
            {CARDS.map((c) => (
              <li
                key={c.title}
                className={
                  "flex flex-1 flex-col gap-3 rounded-lg border border-line px-4 pt-4 lg:px-5 lg:pt-5 " +
                  (c.link ? "pb-1 lg:pb-2" : "pb-4 lg:pb-5")
                }
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-lead text-content-primary">{c.title}</h3>
                  <p translate="no" className="text-xs text-content-tertiary">{c.tools}</p>
                </div>
                <p className="text-pretty text-sm text-content-secondary">{c.text}</p>
                {c.link && (
                  <a
                    href={c.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group -mx-2 inline-flex w-fit items-center gap-1 rounded-md px-2 py-3 text-button-m text-brand-text transition-colors hover:text-brand-text-hover active:text-brand-text-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {keepAI(c.link.label)}
                    <ArrowUpRight className="arrow-nudge-ne h-4 w-4" aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
