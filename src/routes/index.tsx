import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/features/tuzo/pages/home";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    seo(
      "Tuzo Awards | Celebrating young African entrepreneurs",
      "The Tuzo Awards celebrate young entrepreneurs and changemakers in 8 African countries. Awards Night: Nairobi, 12 December 2026.",
    ),
  component: HomePage,
});
