import { useEffect } from "react";

const SITE = "Olha Zadnieprian";
const HOME = `${SITE} | Product Designer`;

/**
 * Browser tab title per page: "Nava · Olha Zadnieprian". No argument = the homepage title.
 * Client-side only: link previews in messengers still read the static <title> and og: tags from index.html.
 */
export function useTitle(page?: string) {
  useEffect(() => {
    document.title = page ? `${page} · ${SITE}` : HOME;
  }, [page]);
}
