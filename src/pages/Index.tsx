import { Navigate } from "react-router-dom";
import Hero from "@/components/Hero";
import WorkSection from "@/components/WorkSection";

/** Old one-page anchors now have their own pages (links to /#ai-workflow went out in cover letters). */
const OLD_ANCHORS: Record<string, string> = {
  "ai-workflow": "/ai-workflow",
  about: "/about",
  contact: "/about",
  monsters: "/illustrations",
  illustrations: "/illustrations",
};

const Index = () => {
  const anchor = decodeURIComponent(window.location.hash.slice(1));
  if (OLD_ANCHORS[anchor]) return <Navigate to={OLD_ANCHORS[anchor]} replace />;

  // Temporary: the old hero and case grid inside the new shell. The master-detail homepage comes in redesign PR 3.
  return (
    <>
      <Hero />
      <WorkSection />
    </>
  );
};

export default Index;
