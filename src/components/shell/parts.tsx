import { keepAI } from "@/components/site/primitives";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { CV_URL, SOCIAL_LINKS } from "@/data/site";

/** 3×20 accent bar on the sidebar's left edge for the active item. */
export const ActiveBar = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn("absolute top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-sm bg-brand", className)} />
);

/** Case logo inside its tile (Figma: Case logo; the mark sits in a square with 4 px padding). */
export const CaseTile = ({ logo, size }: { logo: string; size: 32 | 40 }) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center border border-line-subtle bg-surface",
      size === 32 ? "h-8 w-8 rounded-sm" : "h-10 w-10 rounded-md",
    )}
  >
    <img src={logo} alt="" className={size === 32 ? "h-5 w-5" : "h-6 w-6"} />
  </span>
);

/** "ol" monogram (Figma: Favicon — ol). */
export const Monogram = () => <img src="/logos/ol.svg" alt="" width={40} height={40} className="h-10 w-10 shrink-0" />;

/** Icon-only button (Figma: Icon button). Needs an aria-label. */
export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }>(
  ({ className, active, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn(
        "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-content-secondary transition-colors",
        "hover:bg-surface-hover hover:text-content-primary active:bg-surface-pressed",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-brand-subtle text-content-primary",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
IconButton.displayName = "IconButton";

/** Secondary S button with the CV link (opens the CV on Google Drive). */
export const CvButton = ({ className, arrow = true }: { className?: string; arrow?: boolean }) => (
  <a
    href={CV_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      "inline-flex h-8 items-center justify-center gap-1 rounded-sm border border-line-subtle bg-surface-raised px-3 text-button-s text-content-primary transition-colors",
      "hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      className,
    )}
  >
    CV
    {arrow && <ArrowUpRight className="h-4 w-4" aria-hidden />}
  </a>
);

/** Text-only contact links (Figma: Social link). */
export const SocialLinks = ({ className }: { className?: string }) => (
  <div className={cn("flex flex-wrap items-center", className)}>
    {SOCIAL_LINKS.map((l) => (
      <a
        key={l.label}
        href={l.href}
        {...(l.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        className="rounded-sm px-2 py-1.5 text-xs text-content-secondary transition-colors hover:bg-surface-hover hover:text-content-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {keepAI(l.label)}
      </a>
    ))}
  </div>
);
