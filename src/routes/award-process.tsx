import { createFileRoute } from "@tanstack/react-router";

import { ProcessPage } from "@/features/tuzo/pages/process";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/award-process")({
  head: () =>
    seo(
      "How winners are chosen | Tuzo Awards",
      "The eight phases of the Tuzo Awards 2026, from nominations to Awards Night.",
    ),
  component: ProcessPage,
});
