import { createFileRoute } from "@tanstack/react-router";

import { MediaPage } from "@/features/tuzo/pages/media";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/media")({
  head: () =>
    seo("Media and news | Tuzo Awards", "News, stories and answers from the Tuzo Awards."),
  component: MediaPage,
});
