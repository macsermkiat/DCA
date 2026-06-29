// Single source of truth for the lesson sequence: drives nav, step-bar, prev/next,
// and per-route document titles. One concept per route, deep-linkable.
export interface RouteMeta {
  path: string;
  /** Short label for nav + step bar. */
  label: string;
  /** Long title for the document <title> and the page <h1>. */
  title: string;
}

export const ROUTES: readonly RouteMeta[] = [
  { path: "/", label: "Intro", title: "Is your model accurate, or is it useful?" },
  { path: "/threshold", label: "Threshold", title: "Threshold probability" },
  { path: "/net-benefit", label: "Net benefit", title: "Net benefit" },
  { path: "/playground", label: "Playground", title: "Decision-curve playground" },
] as const;

export const SITE_TITLE = "Decision Curve Analysis, explained";

export function routeIndex(path: string): number {
  return ROUTES.findIndex((r) => r.path === path);
}
