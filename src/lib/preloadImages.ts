/**
 * First-screen pictures of the More pages. They are fetched once the site is idle after the first load, so a click in
 * the sidebar shows them together with the page instead of an empty box that fills in a moment later
 * (desktop video, 17 Dec: the AI screenshot popped in ~200 ms after the page, the About photo faded in behind it).
 * The same src / srcSet / sizes as on the pages, so the browser picks the same file and finds it in its cache.
 */
export const AI_SHOT = {
  src: "/ai/pr-commits-1000.webp",
  srcSet: "/ai/pr-commits-1000.webp 1000w, /ai/pr-commits-1952.webp 1952w",
  sizes: "(min-width: 768px) 50vw, 100vw",
};
export const ABOUT_PHOTO = "/avatar-4x5-800.webp";

/** ~25 KB for the photo and one size of the screenshot; skipped when the visitor asked to save data. */
export function preloadMorePages() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;
  const run = () => {
    const shot = new Image();
    shot.sizes = AI_SHOT.sizes;
    shot.srcset = AI_SHOT.srcSet;
    shot.src = AI_SHOT.src;
    const photo = new Image();
    photo.src = ABOUT_PHOTO;
  };
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 3000 });
  else window.setTimeout(run, 1500);
}
