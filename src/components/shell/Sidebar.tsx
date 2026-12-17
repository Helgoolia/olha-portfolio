import { keepAI } from "@/components/site/primitives";
import { useRef, useState, type ReactElement } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLeftToLine, ArrowRightFromLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { projects } from "@/data/projects";
import { MORE_LINKS, SIDEBAR_CASES } from "@/data/site";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Portal as TooltipPortal } from "@radix-ui/react-tooltip";
import { ActiveBar, CaseTile, CvButton, IconButton, Monogram, SocialLinks } from "./parts";
import { useCaseNavigation } from "./useCaseNavigation";

const titleOf = (id: string) => projects.find((p) => p.id === id)?.title ?? id;

/** Item states (Figma): Hover → state/hover, Pressed → state/pressed (overlays, see .state-layer), Active → accent/subtle + bar, no overlay. */
const itemBase =
  "relative flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Collapsed rail only, for the 6 menu items. Figma: Tooltip (Lines=Two for cases, One for More) — surface/raised, border/default, radius sm, 8/12 padding. Opens to the right. */
// Portal: the sticky sidebar is its own stacking context, so an in-place tooltip would slide under the content
const Tip = ({ title, hint }: { title: string; hint?: string }) => (
  <TooltipPortal>
  <TooltipContent
    side="right"
    sideOffset={8}
    className="flex flex-col gap-0.5 rounded-sm border-line bg-surface-raised px-3 py-2 shadow-none"
  >
    <span className="text-sm font-medium text-content-primary">{keepAI(title)}</span>
    {hint && <span className="text-xs text-content-secondary">{hint}</span>}
  </TooltipContent>
  </TooltipPortal>
);

/**
 * Tooltip for a rail item. Opens only while the item is hovered or has keyboard focus (:focus-visible).
 * Radix also opens on any focus, so a link that kept focus after a click popped its tooltip back up
 * when the window regained focus (switching tabs or apps), with the mouse elsewhere.
 */
function RailTip({ title, hint, children }: { title: string; hint?: string; children: ReactElement }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null); // typed as Trigger expects; with asChild it holds the child (button or link)
  const onOpenChange = (next: boolean) => {
    const el = trigger.current;
    if (next && !(el?.matches(":hover") || el?.matches(":focus-visible"))) return;
    setOpen(next);
  };
  return (
    <Tooltip open={open} onOpenChange={onOpenChange}>
      <TooltipTrigger asChild ref={trigger}>
        {children}
      </TooltipTrigger>
      <Tip title={title} hint={hint} />
    </Tooltip>
  );
}

const GroupLabel = ({ children }: { children: string }) => (
  <p className="pl-2 text-overline uppercase text-content-tertiary">{children}</p>
);

/** instant: the page change itself expanded or collapsed the panel, so its width snaps instead of animating (AppShell). */
type Props = { collapsed: boolean; instant?: boolean; canCollapse: boolean; onToggle: () => void };

/**
 * Desktop sidebar (Figma: Sidebar 288 / Sidebar (collapsed) 64). Sticky, only the content scrolls.
 * Collapse/expand mirrors the Figma prototype (Smart animate, ease in-out, 250 ms): the panel's width animates,
 * the content swaps and fades in (expanding reveals it as the panel grows). No motion with prefers-reduced-motion.
 */
export function Sidebar({ collapsed, instant = false, canCollapse, onToggle }: Props) {
  const { activeCase, openCase } = useCaseNavigation();
  return (
    <div
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 overflow-hidden border-r border-line bg-sidebar-bg ease-in-out motion-reduce:transition-none lg:block",
        !instant && "transition-[width]",
        collapsed ? "w-16" : "w-72",
      )}
      style={instant ? undefined : { transitionDuration: "250ms" }}
    >
      {collapsed ? (
        <Collapsed key="collapsed" activeCase={activeCase} openCase={openCase} onToggle={onToggle} />
      ) : (
        <Expanded key="expanded" activeCase={activeCase} openCase={openCase} canCollapse={canCollapse} onToggle={onToggle} />
      )}
    </div>
  );
}

/** Content fades in after a collapse/expand swap. */
const swapIn = "animate-in fade-in duration-200 ease-out motion-reduce:animate-none";

type NavProps = { activeCase: string | null; openCase: (id: string) => void };

function Expanded({ activeCase, openCase, canCollapse, onToggle }: NavProps & { canCollapse: boolean; onToggle: () => void }) {
  return (
    <aside className={cn("flex h-full w-72 flex-col gap-4 overflow-y-auto px-2 py-4", swapIn)}>
      <div className="flex items-center gap-3 border-b border-line-subtle pb-4 pl-1">
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Monogram />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span translate="no" className="truncate font-heading text-name text-content-primary">Olha Zadnieprian</span>
            <span className="text-xs text-content-secondary">Product Designer</span>
          </span>
        </Link>
        {canCollapse && (
          <IconButton aria-label="Collapse sidebar" onClick={onToggle}>
            <ArrowLeftToLine className="h-4 w-4" />
          </IconButton>
        )}
      </div>

      <nav className="flex flex-col gap-6" aria-label="Main">
        <div className="flex flex-col gap-2">
          <GroupLabel>Cases</GroupLabel>
          <ul className="flex flex-col gap-1">
            {SIDEBAR_CASES.map((c) => {
              const active = activeCase === c.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => openCase(c.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(itemBase, active ? "bg-brand-subtle" : "state-layer")}
                  >
                    {active && <ActiveBar className="-left-2" />}
                    <CaseTile logo={c.logo} size={32} />
                    <span className="flex min-w-0 flex-col">
                      <span translate="no" className="text-sm font-medium text-content-primary">{titleOf(c.id)}</span>
                      {/* Active row: secondary, tertiary on accent/subtle was 4.24:1 (below AA). Figma component updated 17 Dec. */}
                      <span className={cn("line-clamp-2 text-xs", active ? "text-content-secondary" : "text-content-tertiary")}>{c.subtitle}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <GroupLabel>More</GroupLabel>
          <ul className="flex flex-col gap-1">
            {MORE_LINKS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) => cn(itemBase, isActive ? "bg-brand-subtle" : "state-layer")}>
                  {({ isActive }) => (
                    <>
                      {isActive && <ActiveBar className="-left-2" />}
                      <span className="flex w-8 justify-center text-content-secondary">
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="text-sm text-content-primary">{keepAI(label)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="mt-auto flex flex-col gap-4 pl-2">
        <CvButton className="w-full" />
        <SocialLinks className="justify-between border-t border-line-subtle pt-4" />
      </div>
    </aside>
  );
}

/** Collapsed rail: tiles and icons with tooltips; same 40 px plates, active = tint + bar on the rail edge. */
function Collapsed({ activeCase, openCase, onToggle }: NavProps & { onToggle: () => void }) {
  const { pathname } = useLocation();
  return (
    <aside className={cn("flex h-full w-16 flex-col items-center gap-2 overflow-y-auto py-4", swapIn)}>
      <Link to="/" aria-label="Home" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Monogram />
      </Link>
      <IconButton aria-label="Expand sidebar" onClick={onToggle}>
        <ArrowRightFromLine className="h-4 w-4" />
      </IconButton>
      <span className="h-px w-8 bg-line-subtle" aria-hidden />

      <nav className="flex flex-col items-center gap-2" aria-label="Main">
        {SIDEBAR_CASES.map((c) => {
          const active = activeCase === c.id;
          return (
            <RailTip key={c.id} title={titleOf(c.id)} hint={c.subtitle}>
                <button
                  type="button"
                  onClick={() => openCase(c.id)}
                  aria-label={titleOf(c.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-line bg-brand-subtle"
                      : "border-line-subtle bg-surface state-layer",
                  )}
                >
                  {active && <ActiveBar className="-left-3" />}
                  <img src={c.logo} alt="" className="h-5 w-5" />
                </button>
            </RailTip>
          );
        })}

        <span className="h-px w-8 bg-line-subtle" aria-hidden />

        {MORE_LINKS.map(({ to, label, icon: Icon }) => {
          // Active is computed here, not via NavLink's className function: TooltipTrigger (asChild, inside RailTip) merges className as a string and drops the function.
          const active = pathname === to;
          return (
            <RailTip key={to} title={label}>
                <NavLink
                  to={to}
                  aria-label={label}
                  className={cn(
                    "relative flex h-8 w-8 items-center justify-center rounded-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-brand-subtle text-brand-text hover:text-brand-text" : "state-layer",
                  )}
                >
                  {active && <ActiveBar className="-left-4" />}
                  <Icon className="h-4 w-4" aria-hidden />
                </NavLink>
            </RailTip>
          );
        })}
      </nav>

      <CvButton className="mt-auto" arrow={false} />
    </aside>
  );
}
