import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useTitle } from "@/hooks/useTitle";
import { secondaryButton } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

/** 404 (Figma: Page not found). Same header pattern as the other pages; the sidebar stays so the visitor can move on. */
const NotFound = () => {
  useTitle("Page not found");

  return (
    <article className="flex flex-col gap-10 px-4 pb-12 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h1 className="font-heading text-page text-content-primary">Page not found</h1>
          <p className="max-w-[760px] text-pretty font-heading text-lead text-content-primary">
            This page doesn't exist or has moved.
            <br className="hidden xl:inline" /> The cases and everything else are in the menu.
          </p>
        </div>
        <div className="flex flex-col lg:shrink-0 lg:items-end">
          <Link to="/" className={cn(secondaryButton, "w-full lg:w-auto")}>
            Go to Home
            <ArrowRight className="arrow-nudge h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>
    </article>
  );
};

export default NotFound;
