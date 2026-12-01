import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusCard } from "@/components/site/primitives";

/*
 * About (Figma: More — About desktop / sidebar collapsed / mobile 390).
 * Desktop (lg): two columns, main content + a 320 px column (photo, status card, skills).
 * Below lg one column in this order: header, photo + status card, Experience, How I work, Skills.
 * The two columns become `contents` on mobile, so `order` can interleave their blocks.
 */

const sectionTitle = "font-heading text-title text-content-primary";
const overline = "font-body text-overline uppercase";

type Role = { year: string; title: string; text: ReactNode };

const EXPERIENCE: Role[] = [
  { year: "2026", title: "Product Designer · freelance", text: "Nava, a walking app. Flows, UI and a system built on shadcn/ui." },
  {
    year: "2025",
    title: "UX/UI Designer · MW MEDIA Global, Germany",
    text: "Two AI SaaS products and their design system, from scratch in eight months. Under NDA, I can walk you through it in an interview.",
  },
  {
    year: "2021",
    title: "Moved into product design",
    text: "Courses and self-study, then landing pages, e-commerce and app concepts like My Daily and Book&Bite.",
  },
  {
    year: "Before",
    title: "Vector illustrator · freelance",
    text: (
      <>
        Character illustration. Now a hobby, see{" "}
        <Link
          to="/illustrations"
          className="rounded-[4px] text-content-primary underline decoration-line underline-offset-4 transition-colors hover:decoration-content-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Illustrations
        </Link>
        .
      </>
    ),
  },
];

const SKILLS = ["Product design", "User flows", "Design systems", "AI-assisted design", "Prototyping", "Mobile & SaaS UI", "Figma"];

function Header() {
  return (
    <header className="flex flex-col gap-4">
      <Link
        to="/"
        className="-ml-0.5 flex h-10 w-fit items-center gap-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Home
      </Link>
      <h1 className="font-heading text-page text-content-primary">About</h1>
      <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
        Product designer in Kyiv, working on mobile and SaaS products.
        <br className="hidden lg:inline" /> From first user flows to UI and a system developers can build on.
      </p>
    </header>
  );
}

/** Figma: About / Experience row. Rows have a top divider; the list closes with a bottom one. */
function Experience({ className }: { className?: string }) {
  return (
    <section aria-labelledby="about-experience" className={cn("flex flex-col gap-4", className)}>
      <h2 id="about-experience" className={sectionTitle}>
        Experience
      </h2>
      <ol className="border-b border-line-subtle">
        {EXPERIENCE.map((r) => (
          <li key={r.year} className="flex gap-4 border-t border-line-subtle py-4 text-sm">
            <p className="w-12 shrink-0 text-content-tertiary">{r.year}</p>
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="font-body text-sm font-medium text-content-primary">{r.title}</h3>
              <p className="text-pretty text-content-secondary">{r.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function HowIWork({ className }: { className?: string }) {
  return (
    <section aria-labelledby="about-how" className={cn("flex flex-col gap-4", className)}>
      <h2 id="about-how" className={sectionTitle}>
        How I work
      </h2>
      <div className="flex flex-col gap-3 text-pretty text-sm text-content-secondary">
        <p>I work closely with PMs and engineers. Clean Figma files and handoffs with tokens, components, states and edge cases.</p>
        <p>I prototype and build with AI. This site is maintained with Claude as my coding agent.</p>
      </div>
    </section>
  );
}

function Profile({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 lg:gap-4", className)}>
      <img
        src="/avatar-4x5-800.webp"
        width={800}
        height={1000}
        alt="Olha Zadnieprian"
        decoding="async"
        className="aspect-[4/5] w-full rounded-lg border border-line-subtle object-cover"
      />
      <StatusCard />
    </div>
  );
}

/** Figma: Skills panel with About / Skill rows (the first row has no divider). */
function Skills({ className }: { className?: string }) {
  return (
    <section aria-labelledby="about-skills" className={cn("rounded-lg border border-line px-4 pb-1 pt-3", className)}>
      <h2 id="about-skills" className={cn(overline, "text-content-tertiary")}>
        Skills
      </h2>
      <ul className="pt-2">
        {SKILLS.map((s, i) => (
          <li key={s} className={cn("py-2 text-sm text-content-primary", i > 0 && "border-t border-line-subtle")}>
            {s}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className="flex flex-col gap-12 px-4 pb-12 pt-5 lg:gap-10 lg:px-8 lg:pb-16 lg:pt-8">
      <Header />
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-10">
        <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-10">
          <Experience className="order-2" />
          <HowIWork className="order-3" />
        </div>
        <div className="contents lg:flex lg:w-80 lg:shrink-0 lg:flex-col lg:gap-4">
          <Profile className="order-1" />
          <Skills className="order-4" />
        </div>
      </div>
    </article>
  );
}
