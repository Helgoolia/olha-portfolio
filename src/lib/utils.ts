import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge doesn't know our custom type sizes (tailwind.config fontSize), so it read
 * `text-overline` / `text-button-m` as colors and dropped them next to `text-content-*`.
 * Registering them as font sizes keeps both the size and the color.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["page", "title", "lead", "name", "overline", "button-s", "button-m", "logo"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
