import { routes } from "./routes";

export function getRelatedPages(currentPage: string) {
  const page = routes[currentPage];
  if (!page) return [];

  return page.related.map(key => ({
    key,
    path: routes[key]?.path || "#",
    name: key.charAt(0).toUpperCase() + key.slice(1)
  }));
}
