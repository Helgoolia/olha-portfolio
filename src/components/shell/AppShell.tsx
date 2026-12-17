import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { preloadMorePages } from "@/lib/preloadImages";
import { Sidebar } from "./Sidebar";
import { CvButton, Monogram, SocialLinks } from "./parts";

/**
 * App layout of the redesign (Figma: Portfolio Website → Site Pages v2).
 * - lg and up: sticky sidebar (288, or the 64 rail) + scrolling content.
 * - below lg: sticky top bar + content + footer.
 * The collapsed sidebar isn't remembered between visits: each visit starts expanded.
 * The homepage always shows the full sidebar (its case list is the selector).
 */
export function AppShell() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const onHome = pathname === "/";
  const sidebarCollapsed = collapsed && !onHome;

  // The sidebar animates its width only when the toggle changes it. When the page change itself changes it
  // (collapsed rail → homepage always expands, homepage → a page where it was collapsed), it snaps with the page:
  // a 250 ms resize under the new page made the homepage cover jump (it crosses the 2:1 wide/narrow switch
  // mid-way and resizes every frame; Olha's video, 11 Dec). Previous-render values, React's "derive from props" pattern.
  const [prev, setPrev] = useState({ pathname, sidebarCollapsed, instant: false });
  if (prev.pathname !== pathname || prev.sidebarCollapsed !== sidebarCollapsed) {
    setPrev({
      pathname,
      sidebarCollapsed,
      instant: prev.pathname !== pathname && prev.sidebarCollapsed !== sidebarCollapsed,
    });
  }

  // Once, when the site is idle: fetch the first-screen pictures of the More pages (see preloadImages.ts).
  useEffect(preloadMorePages, []);

  // New page → start at the top (switching the homepage preview keeps the scroll: same pathname)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full bg-canvas">
      {/*
        Figma: Skip link. Keyboard only: off screen until it gets focus with the first Tab, then shown
        top-left of the content area (sidebar 288 / rail 64 on desktop). Enter moves focus to <main>.
      */}
      <a
        href="#content"
        className={cn(
          "fixed left-4 top-4 z-50 -translate-y-24 rounded-md border border-line-subtle bg-surface-raised px-3 py-2 text-sm font-medium text-content-primary transition-transform focus:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          onHome || !collapsed ? "lg:left-[304px]" : "lg:left-20",
        )}
      >
        Skip to content
      </a>
      <Sidebar collapsed={sidebarCollapsed} instant={prev.instant} canCollapse={!onHome} onToggle={() => setCollapsed((c) => !c)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        {/*
          One page-level fade when the page changes (keyed by pathname): 200 ms, no movement.
          Switching the homepage preview keeps the same pathname, so it does not replay. Off with reduced motion.
        */}
        <main id="content" tabIndex={-1} key={pathname} className="page-enter min-w-0 flex-1 outline-none">
          <Outlet />
        </main>
        <footer className="border-t border-line-subtle bg-sidebar-bg px-4 pb-8 pt-6 lg:hidden">
          <SocialLinks className="justify-between" />
        </footer>
      </div>
    </div>
  );
}

/** Mobile top bar (Figma: Top bar). The profile leads home; CV opens in a new tab. */
function MobileTopBar() {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line-subtle bg-sidebar-bg px-4 py-3 lg:hidden">
      <Link to="/" className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Monogram />
        <span className="flex flex-col gap-0.5">
          <span translate="no" className="font-heading text-name text-content-primary">Olha Zadnieprian</span>
          <span className="text-xs text-content-secondary">Product Designer</span>
        </span>
      </Link>
      <CvButton />
    </header>
  );
}
