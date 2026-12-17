import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeIn } from "@/lib/imgFade";
import { ABOUT_PHOTO } from "@/lib/preloadImages";
import { StatusCard } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";

/*
 * About (Figma: More — About desktop / sidebar collapsed / mobile 390).
 * Desktop (lg): two columns, main content + a 320 px column (photo, status card, skills).
 * Below sm one column: header, photo + status card, Experience, Off screen, Skills.
 * sm–lg: photo 320 next to status card + skills, then Experience and Off screen.
 * lg: header in the left column, right column level with the title.
 */

const sectionTitle = "font-heading text-title text-content-primary";
const overline = "font-body text-overline uppercase";

type Role = { year: string; title: string; text: string };

const EXPERIENCE: Role[] = [
  { year: "2026", title: "Product Designer · freelance", text: "Nava, a walking app. Flows, UI and a system built on shadcn/ui." },
  {
    year: "2025",
    title: "UX/UI Designer · MW MEDIA Global, Germany",
    text: "2 AI SaaS products and their design system, from scratch in 8 months (NDA).",
  },
  {
    year: "2021",
    title: "Moved into product design",
    text: "Courses and self-study, then landing pages, e-commerce and app concepts like My Daily and Book&Bite.",
  },
  { year: "Before", title: "Vector Illustrator · freelance", text: "Character illustration, now a hobby." },
];

const SKILLS = ["Product design", "User flows", "Interaction design", "Design systems", "AI-assisted design", "Prototyping", "Mobile & web UI", "Figma"];

function Header({ className }: { className?: string }) {
  return (
    <header className={cn("flex flex-col gap-4", className)}>
      <Link
        to="/"
        className="-ml-2.5 flex h-10 w-fit items-center gap-2 rounded-md pl-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Home
      </Link>
      <h1 className="font-heading text-page text-content-primary">About me</h1>
      <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
        Product designer in Kyiv, working remotely with cross-functional teams.
        <br className="hidden xl:inline" /> I start from the problem and its rules, then shape the flows and UI.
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

function OffScreen({ className }: { className?: string }) {
  return (
    <section aria-labelledby="about-off-screen" className={cn("flex flex-col gap-4", className)}>
      <h2 id="about-off-screen" className={sectionTitle}>
        Off screen
      </h2>
      {/* Two lines on desktop: the motto, then the cat (same pattern as the page leads) */}
      <p className="max-w-[720px] text-pretty text-sm text-content-secondary">
        Driven by logic, usability and cats.
        <br className="hidden xl:inline" /> Mine reviews every layout from the keyboard, and blocks the monitor when he
        thinks it's time for a break.
      </p>
    </section>
  );
}

/** Photo + status card. Below sm they stack (gap 16); from sm to lg they become cells of the aside grid and the photo fills the height of status + skills. */
function Profile({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 sm:contents lg:flex", className)}>
      <img
        src={ABOUT_PHOTO}
        width={800}
        height={1000}
        alt="Olha Zadnieprian"
        decoding="async"
        {...fadeIn}
        className="img-fade aspect-[4/5] w-full rounded-lg border border-line-subtle object-cover sm:row-span-2 sm:h-full sm:min-h-0 sm:aspect-auto sm:self-stretch lg:aspect-[4/5] lg:h-auto lg:self-auto"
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
      {/* Industry terms: designers use them in English, and the translator mangled them ("Системи проектування") */}
      <ul translate="no" className="pt-2">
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
  useTitle("About me");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <article className="px-4 pb-12 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      {/*
        Below sm one column: header, photo + status card, Experience, Off screen, Skills (columns are `contents`, blocks use `order`).
        sm–lg: header, then photo 320 next to status card + skills, then Experience and Off screen.
        lg: the header sits in the left column, so the right column (photo, status, skills) starts level with the title.
      */}
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-10">
        <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-10">
          <Header className="order-none" />
          <Experience className="order-2" />
          <OffScreen className="order-3" />
        </div>
        <aside className="contents sm:order-1 sm:grid sm:grid-cols-[320px_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-4 lg:flex lg:w-80 lg:shrink-0 lg:flex-col lg:items-stretch">
          <Profile className="order-1" />
          <Skills className="order-4" />
        </aside>
      </div>
    </article>
  );
}
