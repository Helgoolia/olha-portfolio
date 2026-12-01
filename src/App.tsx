import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useParams } from "react-router-dom";
import Index from "./pages/Index";
import CasePage from "./pages/CasePage";
import NotFound from "./pages/NotFound";
import { AboutPage } from "./pages/MorePages";
import IllustrationsPage from "./pages/IllustrationsPage";
import AiWorkflowPage from "./pages/AiWorkflowPage";
import { AppShell } from "./components/shell/AppShell";
import { projects } from "./data/projects";

const queryClient = new QueryClient();

/** Hidden landing cases (Pure Hair, Legal Co., Kafka) and unknown ids go to the homepage — no 404 from old links. */
const CaseRoute = () => {
  const { id } = useParams();
  const project = projects.find((p) => p.id === id);
  if (!project || project.hidden) return <Navigate to="/" replace />;
  return <CasePage project={project} />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider delayDuration={300}>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Index />} />
            <Route path="/project/:id" element={<CaseRoute />} />
            <Route path="/ai-workflow" element={<AiWorkflowPage />} />
            <Route path="/illustrations" element={<IllustrationsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
