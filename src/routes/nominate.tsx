import { createFileRoute } from "@tanstack/react-router";

import { NominatePage } from "@/features/tuzo/pages/nominate";
import { categories } from "@/features/tuzo/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nominate")({
  validateSearch: (search: Record<string, unknown>): { category?: string } =>
    categories.some((item) => item.slug === search["category"])
      ? { category: String(search["category"]) }
      : {},
  head: () =>
    seo("Nominate a founder | Tuzo Awards", "Put a founder forward for Tuzo Awards 2027."),
  component: function NominateRoute() {
    return <NominatePage presetCategory={Route.useSearch().category ?? ""} />;
  },
});
