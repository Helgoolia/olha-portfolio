import { FULL_SIZE, MONSTER_FIGURES, type Box } from "@/data/monsterFigures";

/*
 * Lightbox zoom (11 Dec 2026, Figma: Motion → Lightbox zoom).
 * The character flies from its card to the centre and back, like Photos or medium-zoom.
 * We match the character itself, not the picture boxes: the card shows the full picture with object-cover,
 * the lightbox shows the full picture (desktop) or a crop (mobile) with object-contain.
 */

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"; // = --ease-out in index.css
export const ZOOM_IN_MS = 300;
export const ZOOM_OUT_MS = 250;
export const BACKDROP_IN_MS = 250;
export const BACKDROP_OUT_MS = 250;
/** Closing fade of the backdrop and controls. With easeOutQuint a full-screen layer lost ~75% of its opacity in the
 *  first frames and read as a cut on iPhone (11 Dec); a gentle in-out curve over the flight's 250 ms reads as a fade. */
export const FADE_OUT_EASE = "cubic-bezier(0.33, 0, 0.67, 1)";
export const STEP_MS = 150;

type Rect = { x: number; y: number; w: number; h: number };

const toRect = (r: DOMRect): Rect => ({ x: r.left, y: r.top, w: r.width, h: r.height });

/** Where an image of natural size (iw × ih) is drawn inside a box with object-fit cover or contain. */
function fitted(box: Rect, iw: number, ih: number, fit: "cover" | "contain"): Rect {
  const s = fit === "cover" ? Math.max(box.w / iw, box.h / ih) : Math.min(box.w / iw, box.h / ih);
  const w = iw * s, h = ih * s;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

const figureIn = (pic: Rect, [x0, y0, x1, y1]: Box): Rect => ({
  x: pic.x + pic.w * x0,
  y: pic.y + pic.h * y0,
  w: pic.w * (x1 - x0),
  h: pic.h * (y1 - y0),
});

/**
 * Transform (origin top left) that puts the lightbox image's character exactly over the card's character.
 * `cropped`: the lightbox shows the mobile crop.
 */
export function zoomTransform(n: number, cardImg: HTMLElement, lightboxImg: HTMLElement, cropped: boolean): string {
  const fig = MONSTER_FIGURES[n];
  const [fw, fh] = FULL_SIZE;
  const from = figureIn(fitted(toRect(cardImg.getBoundingClientRect()), fw, fh, "cover"), fig.full);

  const box = toRect(lightboxImg.getBoundingClientRect());
  const [iw, ih] = cropped ? fig.cropSize : FULL_SIZE;
  const to = figureIn(fitted(box, iw, ih, "contain"), cropped ? fig.crop : fig.full);

  const s = from.w / to.w;
  const tx = from.x - box.x - s * (to.x - box.x);
  const ty = from.y - box.y - s * (to.y - box.y);
  return `translate(${tx}px, ${ty}px) scale(${s})`;
}

/** The card is on screen enough to fly back to it; otherwise the lightbox closes with a plain fade. */
export function isOnScreen(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > 40 && r.top < window.innerHeight - 40 && r.right > 0 && r.left < window.innerWidth;
}

const cropUrl = (n: number) => `/monsters/monster-${n}-crop.webp`;
const preloaded = new Set<number>();
/** Mobile lightbox shows a crop that the grid never loads. Start loading it on touch (before the tap ends)
 *  and for the neighbours once the lightbox is open, so the flight doesn't wait for the file. */
export function preloadCrop(n: number) {
  if (preloaded.has(n) || !window.matchMedia("(max-width: 1023px)").matches) return;
  preloaded.add(n);
  const im = new Image();
  im.src = cropUrl(n);
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
