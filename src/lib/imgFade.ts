import type { SyntheticEvent } from "react";

/**
 * Pictures fade in once loaded (.img-fade in index.css, 300 ms); cached ones show at once.
 * Spread onto an <img> together with the `img-fade` class: <img {...fadeIn} className="img-fade …" />.
 */
export const fadeIn = {
  ref: (el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth) el.dataset.loaded = "";
  },
  onLoad: (e: SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.dataset.loaded = "";
  },
};
