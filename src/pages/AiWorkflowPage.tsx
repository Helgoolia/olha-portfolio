import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* Figma: More — How I work with AI (desktop / mobile 390). */

const STEPS = [
  { n: "01", title: "I define the problem", text: "Goals, scope and constraints: what a good result looks like." },
  { n: "02", title: "AI drafts and builds", text: "Flows, copy and Figma components, and code as pull requests." },
  { n: "03", title: "I review and refine", text: "I check every frame and change, send back edits, and approve what ships." },
];

const CARDS = [
  {
    title: "Flows and copy",
    tools: "Claude",
    text: "I explore user flows, edge cases and UI copy with Claude, then decide what goes into the design.",
  },
  {
    title: "Production in Figma",
    tools: "Claude · Figma",
    text: "Claude builds frames, components, variables and prototypes in Figma. I set the structure, layout and type, and review every step. This site's design system was made this way.",
  },
  {
    title: "Design to working product",
    tools: "Claude Code · GitHub · Vercel",
    text: "The web version of My Daily is designed and built with Claude: changes come as pull requests, I review and merge, and Vercel deploys. The first version is live and in user testing.",
    // ?t=portfolio tags visits from this site in Clarity.
    link: { label: "Open My Daily web", href: "https://my-daily-black.vercel.app/?t=portfolio" },
  },
];

/** Mobile: one 40px tap target back to the homepage (desktop uses the sidebar). */
export const BackHome = () => (
  <Link
    to="/"
    className="-ml-0.5 flex h-10 w-fit items-center gap-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
  >
    <ArrowLeft className="h-4 w-4" aria-hidden />
    Home
  </Link>
);

const groupLabel = "font-body text-overline uppercase text-content-tertiary";

export default function AiWorkflowPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className="flex flex-col gap-10 px-4 pb-12 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <header className="flex flex-col gap-4">
        <BackHome />
        <h1 className="font-heading text-page text-content-primary">How I work with AI</h1>
        <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
          AI is part of every stage of my process.
          <br className="hidden md:inline" /> I{"\u00a0"}make the decisions, and AI speeds up the execution.
        </p>
      </header>

      <div className="flex flex-col gap-10">
        {/* Two labelled groups, 40 apart, so the 3 steps and 3 cards don't read as pairs */}
        <section aria-labelledby="ai-process" className="flex flex-col gap-3">
          <h2 id="ai-process" className={groupLabel}>
            Process
          </h2>
          {/* Process: one panel, steps side by side on desktop, stacked on mobile */}
          {/* Dividers are inset like the Status card divider: 20 from top and bottom on desktop, 16 from the sides on mobile */}
          <ol className="flex flex-col rounded-lg border border-line bg-surface lg:flex-row">
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                className={cn(
                  "relative flex flex-1 flex-col gap-2 p-4 lg:p-5",
                  i > 0 &&
                    "before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-line-subtle lg:before:inset-x-auto lg:before:inset-y-5 lg:before:left-0 lg:before:h-auto lg:before:w-px",
                )}
              >
                <span className="text-base font-medium text-brand-text">{s.n}</span>
                <h3 className="font-body text-sm font-medium text-content-primary">{s.title}</h3>
                <p className="text-pretty text-sm text-content-secondary">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ai-tools" className="flex flex-col gap-3">
          <h2 id="ai-tools" className={groupLabel}>
            Where I use AI
          </h2>
          {/* Tools: border-only cards */}
          <ul className="flex flex-col gap-4 lg:flex-row">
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
                  <p className="text-xs text-content-tertiary">{c.tools}</p>
                </div>
                <p className="text-pretty text-sm text-content-secondary">{c.text}</p>
                {c.link && (
                  <a
                    href={c.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1 rounded-md py-3 text-button-m text-brand-text transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {c.link.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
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
