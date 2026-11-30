import AiWorkflowSection from "@/components/AiWorkflowSection";
import CreativeExperiments from "@/components/CreativeExperiments";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";

// Temporary: the More pages show the old sections inside the new shell. Rebuilt in redesign PRs 5–7.
export const AiWorkflowPage = () => <AiWorkflowSection />;
export const IllustrationsPage = () => <CreativeExperiments />;
export const AboutPage = () => (
  <>
    <AboutSection />
    <ContactSection />
  </>
);
