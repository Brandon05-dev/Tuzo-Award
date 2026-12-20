import { createFileRoute, notFound } from "@tanstack/react-router";

import { NotFoundPage } from "@/features/tuzo/pages/not-found";

/** Catch-all: any address without a page of its own shows the 404 page. */
export const Route = createFileRoute("/$")({
  loader: () => {
    throw notFound();
  },
  head: () => ({ meta: [{ title: "Page not found | Tuzo Awards" }] }),
  notFoundComponent: NotFoundPage,
});
