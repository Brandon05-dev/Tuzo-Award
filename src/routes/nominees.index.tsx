import { createFileRoute } from "@tanstack/react-router";

import { NomineesPage } from "@/features/tuzo/pages/nominees";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nominees/")({
  head: () =>
    seo(
      "2026 nominees | Tuzo Awards",
      "Meet the founders nominated for Tuzo Awards 2026, by category, country and stage.",
    ),
  component: NomineesPage,
});
