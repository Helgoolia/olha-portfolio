import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type MutableRefObject, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconButtonGhost, iconButtonSecondary, secondaryButton } from "@/components/site/primitives";
import { useTitle } from "@/hooks/useTitle";
import { MONSTER_FIGURES } from "@/data/monsterFigures";
import {
  BACKDROP_IN_MS, BACKDROP_OUT_MS, EASE_OUT, FADE_OUT_EASE, STEP_MS, ZOOM_IN_MS, ZOOM_OUT_MS,
  isOnScreen, preloadCrop, prefersReducedMotion, zoomTransform,
} from "@/lib/lightboxZoom";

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
        className="-ml-2.5 flex h-10 w-fit items-center gap-2 rounded-md pl-2 pr-2 text-sm text-content-secondary transition-colors hover:text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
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

type CardImgs = MutableRefObject<(HTMLImageElement | null)[]>;

/** hiddenIndex: the card whose character is in the lightbox (it flies out of the card and back into it). */
function Bento({ onOpen, cardImgs, hiddenIndex }: { onOpen: (index: number, opener: HTMLButtonElement) => void; cardImgs: CardImgs; hiddenIndex: number | null }) {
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
                onPointerDown={() => preloadCrop(m.n)}
                aria-label={`Open ${alt(i).toLowerCase()}`}
                className="group relative h-full w-full overflow-hidden rounded-lg border border-line-subtle transition-colors state-press hover:border-line active:border-line-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  ref={(el) => {
                    cardImgs.current[i] = el;
                    // Already in the cache: show at once, no fade.
                    if (el?.complete && el.naturalWidth) el.dataset.loaded = "";
                  }}
                  onLoad={(e) => { e.currentTarget.dataset.loaded = ""; }}
                  src={src(m.n).replace(/\.webp$/, "-800.webp")}
                  srcSet={`${src(m.n).replace(/\.webp$/, "-800.webp")} 800w, ${src(m.n)} 1600w`}
                  sizes={big ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"}
                  width={800}
                  height={600}
                  loading={i < 6 ? "eager" : "lazy"} // the first screen holds up to 6 cards (1024 wide)
                  decoding="async"
                  alt=""
                  className={cn("img-fade h-full w-full object-cover", hiddenIndex === i && "invisible")}
                />
                {/* Expand hint (Figma: Expand hint): an icon, not a button; the whole card is the target. Shown on card hover, keyboard focus and press, desktop only; grows from the center (.hint-reveal). Card states (Figma, 10 Dec): Default border/subtle, Hover border/default, Pressed state/pressed, no fill otherwise. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-3 hidden h-8 w-8 items-center justify-center text-content-tertiary lg:flex"
                >
                  <Maximize2 className="hint-reveal h-4 w-4" />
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

/*
 * Motion (Figma: Motion → Lightbox zoom): the character flies from its card to the centre (300 ms) while the backdrop
 * and controls fade in (250 ms), and flies back into the card of the character shown at the moment (250 ms).
 * If that card is off screen, it closes with a fade. Previous/Next: a 150 ms fade, no flight.
 * Reduced motion: fades only.
 */
const isMobileLightbox = () => window.matchMedia("(max-width: 1023px)").matches;

function Lightbox({ index, onClose, onStep, cardImg }: { index: number; onClose: CloseFn; onStep: (d: 1 | -1) => void; cardImg: (i: number) => HTMLImageElement | null }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closing = useRef(false);
  const firstIndex = useRef(index);
  const m = MONSTERS[index];
  const fig = MONSTER_FIGURES[m.n];

  // Desktop: until the 1600 picture is decoded, show the card's own picture (same framing, already loaded),
  // so the flight is never empty. Mobile uses the crop (<source>), which we wait for briefly instead.
  const [hiRes, setHiRes] = useState<Record<number, true>>({});
  useEffect(() => {
    if (hiRes[m.n]) return;
    let live = true;
    const im = new Image();
    im.src = src(m.n);
    im.decode().then(() => live && setHiRes((h) => ({ ...h, [m.n]: true })), () => {});
    return () => { live = false; };
  }, [m.n, hiRes]);
  const desktopSrc = hiRes[m.n] ? src(m.n) : cardImg(index)?.currentSrc || src(m.n);

  const fade = (el: Element | null, from: number, to: number, ms: number, easing = EASE_OUT) =>
    el?.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing, fill: "both" });

  // Neighbours' crops, so swiping (and closing on another character) doesn't wait for a file.
  useEffect(() => {
    const len = MONSTERS.length;
    preloadCrop(MONSTERS[(index + 1) % len].n);
    preloadCrop(MONSTERS[(index - 1 + len) % len].n);
  }, [index]);

  // iPhone: overflow hidden on body doesn't stop touch scrolling, so swipes in the lightbox scrolled the page
  // behind it and the grid was elsewhere on close. Block the page's own panning while the lightbox is open
  // (the swipe itself is read from touchstart/touchend).
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const block = (e: globalThis.TouchEvent) => e.preventDefault();
    el.addEventListener("touchmove", block, { passive: false });
    return () => el.removeEventListener("touchmove", block);
  }, []);

  // Scroll lock, once for the whole time the lightbox is open. Hiding the page scrollbar (10 px on Windows/Linux)
  // widened the grid, so the cards moved under the lightbox and jumped back on close; padding keeps the width.
  // Runs before the open effect below, so the flight starts from where the card really is.
  useLayoutEffect(() => {
    const body = document.body;
    const prev = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const bar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (bar > 0) body.style.paddingRight = `${bar}px`;
    return () => {
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.paddingRight;
    };
  }, []);

  // Open: before the first paint, so the picture never flashes in the centre.
  useLayoutEffect(() => {
    const img = imgRef.current, card = cardImg(index);
    fade(backdropRef.current, 0, 1, BACKDROP_IN_MS);
    fade(chromeRef.current, 0, 1, BACKDROP_IN_MS);
    if (!img) return;
    if (prefersReducedMotion() || !card) { fade(img, 0, 1, BACKDROP_IN_MS); return; }
    const mobile = isMobileLightbox();
    const start = zoomTransform(m.n, card, img, mobile);
    img.style.transformOrigin = "0 0";
    img.style.transform = start;
    const fly = () => {
      if (closing.current) return;
      img.style.transform = "";
      img.style.visibility = "";
      img.animate([{ transform: start }, { transform: "none" }], { duration: ZOOM_IN_MS, easing: EASE_OUT });
    };
    if (!mobile || img.complete) { fly(); return; }
    img.style.visibility = "hidden";
    Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 250))]).then(fly);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, on open
  }, []);

  // Previous/Next: a short fade of the new character.
  useEffect(() => {
    if (index === firstIndex.current) { firstIndex.current = -1; return; }
    fade(imgRef.current, 0, 1, STEP_MS);
  }, [index]);

  const requestClose = useCallback<CloseFn>((byKeyboard) => {
    if (closing.current) return;
    closing.current = true;
    const img = imgRef.current, card = cardImg(index);
    const done = () => onClose(byKeyboard);
    fade(backdropRef.current, 1, 0, BACKDROP_OUT_MS, FADE_OUT_EASE);
    fade(chromeRef.current, 1, 0, BACKDROP_OUT_MS, FADE_OUT_EASE);
    if (!img) return done();
    const current = getComputedStyle(img).transform; // mid-flight if it is still opening
    img.getAnimations().forEach((a) => a.cancel());
    img.style.visibility = "";
    img.style.transformOrigin = "0 0";
    const from = current === "none" ? "none" : current;
    let anim: Animation;
    if (!prefersReducedMotion() && card && isOnScreen(card)) {
      // Measure with no transform on the picture, then fly back.
      img.style.transform = "";
      const end = zoomTransform(MONSTERS[index].n, card, img, isMobileLightbox());
      anim = img.animate([{ transform: from }, { transform: end }], { duration: ZOOM_OUT_MS, easing: EASE_OUT, fill: "forwards" });
    } else {
      anim = img.animate([{ opacity: 1, transform: from }, { opacity: 0, transform: "scale(0.96)" }], { duration: BACKDROP_OUT_MS, easing: EASE_OUT, fill: "forwards" });
    }
    anim.finished.then(done, done);
  }, [cardImg, index, onClose]);

  useEffect(() => {
    // Focus the dialog itself: keys work at once, no ring on any button until Tab.
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (closing.current) return;
      if (e.key === "Escape") requestClose(true);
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
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose, onStep]);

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
    <>
    {/* Backdrop: its own fixed layer, empty, with a semi-transparent fill. iOS 26 Safari draws a fixed layer under
        the status bar and the floating toolbar only on those conditions (WebKit bug 300965; fancyBox has the same
        gaps). As a child of the dialog, or extended past it, the page showed through above and below. */}
    <div ref={backdropRef} aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-overlay backdrop-blur-[32px]" />
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Ineffable Monsters"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex touch-none overscroll-contain outline-none items-center justify-center"
      onClick={() => requestClose(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >

      {/* Below lg: a version cropped to the character, so it fills a narrow screen.
          width/height give the box its size before the file loads (the zoom measures it on open). */}
      <picture className="relative">
        <source media="(max-width: 1023px)" srcSet={src(m.n).replace(/\.webp$/, "-crop.webp")} width={fig.cropSize[0]} height={fig.cropSize[1]} />
        <img
        ref={imgRef}
        src={desktopSrc}
        width={1600}
        height={1200}
        alt={alt(index)}
        className="max-h-[min(720px,calc(100vh-160px))] max-w-[calc(100vw-32px)] object-contain will-change-transform lg:max-h-[min(720px,80vh)] lg:max-w-[min(960px,calc(100vw-176px))]"
        onClick={(e) => e.stopPropagation()}
        />
      </picture>

      {/* Controls fade with the backdrop; clicks between them still reach the dialog and close it */}
      <div ref={chromeRef} className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">
      <button type="button" onClick={(e) => { e.stopPropagation(); requestClose(e.detail === 0); }} aria-label="Close" className={cn(iconButtonGhost, "absolute right-4 top-4 lg:right-6 lg:top-6")}>
        <X className="h-4 w-4" aria-hidden />
      </button>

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
      </div>
    </div>
    </>,
    document.body,
  );
}

/* ---------- Page ---------- */

export default function IllustrationsPage() {
  useTitle("Illustrations");
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const cardImgs = useRef<(HTMLImageElement | null)[]>([]);
  const cardImg = useCallback((i: number) => cardImgs.current[i] ?? null, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Focus goes back to the card that opened the lightbox; the ring shows only if the lightbox was closed from the keyboard.
  const close = useCallback((byKeyboard: boolean) => {
    setOpen(null);
    // preventScroll: a tall card (2×2) is often partly off screen, and focusing it scrolled the page right after the flight.
    opener.current?.focus({ preventScroll: true, focusVisible: byKeyboard } as FocusOptions);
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
        cardImgs={cardImgs}
        hiddenIndex={open}
      />
      {open !== null && <Lightbox index={open} onClose={close} onStep={step} cardImg={cardImg} />}
    </article>
  );
}
