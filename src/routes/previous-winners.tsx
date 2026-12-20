import { createFileRoute } from "@tanstack/react-router";

import { WinnersPage } from "@/features/tuzo/pages/winners";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/previous-winners")({
  head: () =>
    seo(
      "Previous winners | Tuzo Awards",
      "Every Tuzo Awards winner since the first edition in 2024.",
    ),
  component: WinnersPage,
});
