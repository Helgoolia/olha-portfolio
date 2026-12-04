import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Fact chip under a case (Figma: Tag). Not clickable. */
export const Tag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex shrink-0 items-center rounded-full border border-line bg-canvas px-3 py-1 text-xs text-content-secondary">
    {children}
  </span>
);

/**
 * Keeps "AI" and product names as they are when the browser translates the page (Chrome turned
 * "AI" into "штучний інтелект" and "My Daily" into "мій щоденний"). The space before the term goes
 * inside the span: translators trim the space at the end of the translated text before it.
 * Use for short UI labels, not for prose.
 */
const KEEP = /(\s?)\b(AI|My Daily|Book&Bite|Nava)\b/g;
export const keepAI = (text: string) => {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(KEEP)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    out.push(
      <span key={i} translate="no">
        {m[1]}
        {m[2]}
      </span>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  // One wrapper, so in a flex parent the parts stay one item (separate items got the flex gap between them)
  return <span>{out}</span>;
};

export const TagList = ({ tags, className }: { tags: string[]; className?: string }) => (
  <ul className={cn("flex flex-wrap gap-2", className)}>
    {tags.map((t) => (
      <li key={t}>
        <Tag>{keepAI(t)}</Tag>
      </li>
    ))}
  </ul>
);

/** Primary M button (Figma: Button, Primary). Icon colour follows the label. */
export const primaryButton =
  "inline-flex items-center justify-center gap-1 rounded-md bg-brand px-5 py-3 text-button-m text-content-primary transition-colors hover:bg-brand-hover active:bg-brand-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

/** Secondary M button (Figma: Button, Secondary): action next to the main one (Full case on Behance). */
export const secondaryButton =
  // padding minus the 1px border, so it is 44px tall like Primary (Figma strokes inside)
  "inline-flex items-center justify-center gap-1 rounded-md border border-line-subtle bg-surface-raised px-[19px] py-[11px] text-button-m text-content-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

/** Button icon (Figma: Button icon, Size S, 32×32, icon 16). The ::after widens the tap area to 44. Needs an aria-label. */
const iconButtonBase =
  "relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-content-secondary transition-colors after:absolute after:-inset-1.5 after:content-[''] hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const iconButtonSecondary = `${iconButtonBase} border border-line-subtle bg-surface-raised`;
export const iconButtonGhost = iconButtonBase;

export const OpenCaseLink = ({ id, className }: { id: string; className?: string }) => (
  <Link to={`/project/${id}`} className={cn(primaryButton, className)}>
    Open case
    <ArrowRight className="h-4 w-4" aria-hidden />
  </Link>
);

/** Kyiv time, e.g. { time: "16:22", offset: "UTC+2" }. */
function kyivNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Kyiv",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { time: `${get("hour")}:${get("minute")}`, offset: get("timeZoneName").replace("GMT", "UTC") };
}

/** Figma: Status card. Time is live (Europe/Kyiv) and updates every minute. */
export function StatusCard({ className }: { className?: string }) {
  const [now, setNow] = useState(kyivNow);

  useEffect(() => {
    const tick = () => setNow(kyivNow());
    // Align to the next minute, then tick every minute.
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className={cn("flex flex-col gap-1.5 rounded-lg border border-line px-4 py-3", className)}>
      <p className="flex items-center gap-2 text-sm font-medium text-content-primary">
        <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden />
        Available for full-time
      </p>
      <p className="text-xs text-content-secondary">
        {/* Ticks every minute: kept away from page translators, which swap text nodes and break React updates */}
        <span translate="no">Kyiv · <time>{now.time}</time> · {now.offset}</span>
      </p>
      <p className="border-t border-line-subtle pt-2 text-xs text-content-tertiary">Replies within 24h</p>
    </div>
  );
}
