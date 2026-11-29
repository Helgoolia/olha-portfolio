import { Palette, Sparkles, User, type LucideIcon } from "lucide-react";

/** Links and labels shared by the sidebar, the mobile top bar and the footer (Figma: Portfolio Website). */
export const CV_URL = "https://drive.google.com/file/d/15Vz1HNTDWkxyr1zDigfVWazYULq_8d58/view";

export const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/helgoolia/" },
  { label: "Email", href: "mailto:zadnipr92@gmail.com" },
  { label: "Behance", href: "https://www.behance.net/helgoolia" },
] as const;

/** Sidebar case list: project id → logo and one-line subtitle. Order = sidebar order; the first is the homepage default. */
export const SIDEBAR_CASES = [
  { id: "nava", logo: "/logos/nava.svg", subtitle: "Walking app · commercial" },
  { id: "MyDaily", logo: "/logos/my-daily.svg", subtitle: "Time tracking · concept" },
  { id: "book-and-bite", logo: "/logos/book-and-bite.svg", subtitle: "Restaurant booking · concept" },
] as const;

export const DEFAULT_CASE = SIDEBAR_CASES[0].id;

/** `hint` = the second line of the collapsed-sidebar tooltip. */
export type MoreLink = { to: string; label: string; hint: string; icon: LucideIcon };

/** "More" pages. /ai-workflow keeps the old #ai-workflow anchor's name, which was sent in cover letters. */
export const MORE_LINKS: MoreLink[] = [
  { to: "/ai-workflow", label: "How I work with AI", hint: "Process and tools", icon: Sparkles },
  { to: "/illustrations", label: "Illustrations", hint: "Vector characters, a hobby", icon: Palette },
  { to: "/about", label: "About", hint: "Experience and skills", icon: User },
];
