import { useCallback } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { DEFAULT_CASE } from "@/data/site";

/**
 * Which case is active and what a click on a case does (notes: Navigation rules):
 * - homepage: the click swaps the preview (?case=…);
 * - case page: the click opens that case;
 * - More pages: the click opens the homepage preview of that case.
 */
export function useCaseNavigation() {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const onHome = pathname === "/";
  const caseMatch = pathname.match(/^\/project\/([^/]+)/);
  const activeCase = onHome ? params.get("case") ?? DEFAULT_CASE : caseMatch ? decodeURIComponent(caseMatch[1]) : null;

  const openCase = useCallback(
    (id: string) => {
      if (onHome) setParams({ case: id }, { replace: true });
      else if (caseMatch) navigate(`/project/${id}`);
      else navigate(`/?case=${encodeURIComponent(id)}`);
    },
    [onHome, caseMatch, setParams, navigate],
  );

  return { onHome, activeCase, openCase };
}
