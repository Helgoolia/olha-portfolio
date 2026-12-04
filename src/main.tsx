import { createRoot } from "react-dom/client";
import App from "./App.tsx";
// Fonts are bundled with the site (not loaded from Google), so they no longer block the first paint.
// Inter with all its subsets: each has a unicode-range, so the browser downloads the Cyrillic file only
// when a page shows Cyrillic (a page translated by the browser). Latin-only imports left translated text
// in a system font.
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
// Space Grotesk has no Cyrillic. Onest stands in for Cyrillic letters in headings (same geometric feel);
// Latin is always covered by Space Grotesk, so Onest loads only on a translated page.
import "@fontsource/onest/500.css";
import "@fontsource/onest/600.css";
import "@fontsource/onest/700.css";
import "./index.css";

// Page translators (Chrome / Google Translate) replace text nodes with their own <font> elements.
// When React then removes or moves a node it no longer owns, it throws and the page goes blank.
// Known React issue (facebook/react#11538); this guard makes those calls no-ops instead of crashing.
if (typeof Node === "function" && Node.prototype) {
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insertBefore.call(this, node, ref) as T;
  };
}

createRoot(document.getElementById("root")!).render(<App />);
