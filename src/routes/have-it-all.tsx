import { createFileRoute } from "@tanstack/react-router";

import { RecognitionPage } from "@/features/tuzo/pages/recognition";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/have-it-all")({
  head: () =>
    seo(
      "What winners receive | Tuzo Awards",
      "What Tuzo nominees and winners receive, during the awards and after.",
    ),
  component: RecognitionPage,
});
