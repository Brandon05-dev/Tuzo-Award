import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/features/tuzo/pages/about";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About | Tuzo Awards", "What the Tuzo Awards are, who runs them and why."),
  component: AboutPage,
});
