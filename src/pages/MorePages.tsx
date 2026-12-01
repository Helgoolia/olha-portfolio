import CreativeExperiments from "@/components/CreativeExperiments";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";

// Temporary: the More pages show the old sections inside the new shell. Rebuilt in redesign PRs 6–7 (AI page done in PR 5).
export const IllustrationsPage = () => <CreativeExperiments />;
export const AboutPage = () => (
  <>
    <AboutSection />
    <ContactSection />
  </>
);
