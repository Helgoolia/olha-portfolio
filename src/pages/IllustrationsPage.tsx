import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconButtonGhost, iconButtonSecondary, secondaryButton } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";

/*
 * Illustrations (Figma: More — Illustrations desktop / sidebar collapsed / mobile 390).
 * Bento grid: a cell's shape follows the character. Wide characters get 2×2, slim ones 1×2 (the image crops
 * at the sides, so the figure doubles), the rest 1×1. Desktop (lg) = 3 columns, below lg = 2 columns.
 * Row height keeps 1×1 cells at 4:3: (container width − gaps) / columns × 3/4.
 */

const BEHANCE_URL = "https://www.behance.net/gallery/156867477/Ineffable-Monsters-Vector-Characters";

/** grid-area as "row / column / span rows / span cols", 1-based like CSS. */
type Area = [row: number, col: number, rows: number, cols: number];
type Monster = { n: number; desktop: Area; mobile: Area };

// Order = reading order on desktop (also the lightbox order).
const MONSTERS: Monster[] = [
  { n: 1, desktop: [1, 1, 2, 2], mobile: [1, 1, 2, 2] },
  { n: 2, desktop: [1, 3, 2, 1], mobile: [3, 1, 2, 1] },
  { n: 3, desktop: [3, 1, 1, 1], mobile: [3, 2, 1, 1] },
  { n: 11, desktop: [3, 2, 2, 1], mobile: [5, 2, 2, 1] },
  { n: 4, desktop: [3, 3, 1, 1], mobile: [4, 2, 1, 1] },
  { n: 5, desktop: [4, 1, 1, 1], mobile: [5, 1, 1, 1] },
  { n: 8, desktop: [4, 3, 1, 1], mobile: [6, 1, 1, 1] },
  { n: 6, desktop: [5, 1, 2, 1], mobile: [9, 1, 2, 1] },
  { n: 7, desktop: [5, 2, 2, 2], mobile: [7, 1, 2, 2] },
  { n: 9, desktop: [7, 1, 1, 1], mobile: [9, 2, 2, 1] },
  { n: 10, desktop: [7, 2, 1, 1], mobile: [11, 1, 1, 1] },
  { n: 12, desktop: [7, 3, 1, 1], mobile: [11, 2, 1, 1] },
];

const area = ([r, c, rs, cs]: Area) => `${r} / ${c} / span ${rs} / span ${cs}`;
const src = (n: number) => `/monsters/monster-${n}.webp`;
const alt = (i: number) => `Ineffable Monsters character ${i + 1} of ${MONSTERS.length}`;

/* ---------- Header ---------- */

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
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h1 className="font-heading text-page text-content-primary">Illustrations</h1>
          <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
            Characters from Ineffable Monsters, my growing series of vector art.
            <br className="hidden xl:inline" /> Drawing came before product design, and it's still my hobby.
          </p>
        </div>
        <div className="flex flex-col lg:shrink-0 lg:items-end">
          <a href={BEHANCE_URL} target="_blank" rel="noopener noreferrer" className={cn(secondaryButton, "w-full lg:w-auto")}>
            View on Behance
            <ArrowUpRight className="arrow-nudge-ne h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------- Bento ---------- */

function Bento({ onOpen }: { onOpen: (index: number, opener: HTMLButtonElement) => void }) {
  return (
    // The wrapper is the size container, so cqw below is the grid's own width.
    <div className="[container-type:inline-size]">
      <ul className="grid grid-cols-2 gap-2 [grid-auto-rows:calc((100cqw-8px)*0.375)] lg:grid-cols-3 lg:gap-4 lg:[grid-auto-rows:calc((100cqw-32px)/4)]">
        {MONSTERS.map((m, i) => {
          const big = m.desktop[3] === 2;
          return (
            <li
              key={m.n}
              className="[grid-area:var(--m)] lg:[grid-area:var(--d)]"
              style={{ "--m": area(m.mobile), "--d": area(m.desktop) } as CSSProperties}
            >
              <button
                type="button"
                onClick={(e) => onOpen(i, e.currentTarget)}
                aria-label={`Open ${alt(i).toLowerCase()}`}
                className="group relative h-full w-full overflow-hidden rounded-lg border border-line-subtle transition-colors state-press hover:border-line active:border-line-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={src(m.n).replace(/\.webp$/, "-800.webp")}
                  srcSet={`${src(m.n).replace(/\.webp$/, "-800.webp")} 800w, ${src(m.n)} 1600w`}
                  sizes={big ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"}
                  width={800}
                  height={600}
                  loading={i < 3 ? "eager" : "lazy"}
                  decoding="async"
                  alt=""
                  className="h-full w-full object-cover"
                />
                {/* Expand hint (Figma: Expand hint): an icon, not a button; the whole card is the target. Shown on card hover, keyboard focus and press, desktop only. Card states (Figma, 10 Dec): Default border/subtle, Hover border/default, Pressed state/pressed, no fill otherwise. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-3 hidden h-8 w-8 items-center justify-center text-content-tertiary opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100 lg:flex"
                >
                  <Maximize2 className="h-4 w-4" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Lightbox ---------- */

/*
 * Figma: More — Illustrations / Lightbox (desktop).
 * Backdrop bg/overlay (95%) + blur 32. Close = Button icon Ghost (top right), Previous/Next = Button icon Secondary
 * at the sides, 24 from the edges, counter bottom centre. Mobile: arrows and counter in one row at the bottom.
 */
/** byKeyboard: closed with Esc or Enter/Space on Close, so the card gets a visible focus ring back. */
type CloseFn = (byKeyboard: boolean) => void;

function Lightbox({ index, onClose, onStep }: { index: number; onClose: CloseFn; onStep: (d: 1 | -1) => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Focus the dialog itself: keys work at once, no ring on any button until Tab.
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(true);
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "Tab" && dialogRef.current) {
        // Keep focus inside the dialog.
        const f = Array.from(dialogRef.current.querySelectorAll<HTMLButtonElement>("button")).filter((el) => el.offsetParent !== null);
        const first = f[0], last = f[f.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === dialogRef.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (active === last || active === dialogRef.current)) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onStep]);

  const m = MONSTERS[index];
  const stop = (fn: () => void) => (e: MouseEvent) => { e.stopPropagation(); fn(); };
  const counter = (
    <p translate="no" className="text-xs text-content-tertiary" aria-live="polite">
      <span className="sr-only">Character </span>
      {index + 1} / {MONSTERS.length}
    </p>
  );
  const prevBtn = (
    <button type="button" onClick={stop(() => onStep(-1))} aria-label="Previous" className={iconButtonSecondary}>
      <ArrowLeft className="h-4 w-4" aria-hidden />
    </button>
  );
  const nextBtn = (
    <button type="button" onClick={stop(() => onStep(1))} aria-label="Next" className={iconButtonSecondary}>
      <ArrowRight className="h-4 w-4" aria-hidden />
    </button>
  );

  // Swipe left/right to step (touch only). A mostly vertical move is ignored.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x, dy = t.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    e.preventDefault(); // no click after a swipe, so it never closes the lightbox
    onStep(dx < 0 ? 1 : -1);
  };

  // Rendered into <body>: the page wrapper's fade creates a stacking context,
  // and inside it the sticky mobile header covered the Close button.
  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Ineffable Monsters"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex outline-none items-center justify-center bg-overlay backdrop-blur-[32px] animate-in fade-in duration-150 ease-out motion-reduce:animate-none"
      onClick={() => onClose(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button type="button" onClick={(e) => { e.stopPropagation(); onClose(e.detail === 0); }} aria-label="Close" className={cn(iconButtonGhost, "absolute right-4 top-4 lg:right-6 lg:top-6")}>
        <X className="h-4 w-4" aria-hidden />
      </button>

      {/* Below lg: a version cropped to the character, so it fills a narrow screen */}
      <picture>
        <source media="(max-width: 1023px)" srcSet={src(m.n).replace(/\.webp$/, "-crop.webp")} />
        <img
        src={src(m.n)}
        alt={alt(index)}
        className="max-h-[min(720px,calc(100vh-160px))] max-w-[calc(100vw-32px)] object-contain lg:max-h-[min(720px,80vh)] lg:max-w-[min(960px,calc(100vw-176px))]"
        onClick={(e) => e.stopPropagation()}
        />
      </picture>

      {/* Desktop: arrows at the sides, counter bottom centre */}
      <div className="absolute left-6 top-1/2 hidden -translate-y-1/2 lg:block">{prevBtn}</div>
      <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 lg:block">{nextBtn}</div>
      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block">{counter}</div>

      {/* Mobile: one row at the bottom */}
      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-6 lg:hidden">
        {prevBtn}
        {counter}
        {nextBtn}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Page ---------- */

export default function IllustrationsPage() {
  useTitle("Illustrations");
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Focus goes back to the card that opened the lightbox; the ring shows only if the lightbox was closed from the keyboard.
  const close = useCallback((byKeyboard: boolean) => {
    setOpen(null);
    opener.current?.focus({ focusVisible: byKeyboard } as FocusOptions);
  }, []);
  const step = useCallback((d: 1 | -1) => setOpen((i) => (i === null ? i : (i + d + MONSTERS.length) % MONSTERS.length)), []);

  return (
    <article className="flex flex-col gap-10 px-4 pb-12 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <Header />
      <Bento
        onOpen={(i, el) => {
          opener.current = el;
          setOpen(i);
        }}
      />
      {open !== null && <Lightbox index={open} onClose={close} onStep={step} />}
    </article>
  );
}
