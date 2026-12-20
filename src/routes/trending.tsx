import { createFileRoute } from "@tanstack/react-router";

import { TrendingPage } from "@/features/tuzo/pages/trending";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/trending")({
  head: () =>
    seo("Trending nominees | Tuzo Awards", "The nominees drawing the most votes this week."),
  component: TrendingPage,
});
