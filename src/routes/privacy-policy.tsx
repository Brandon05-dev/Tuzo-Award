import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/features/tuzo/pages/legal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  head: () => seo("Privacy policy | Tuzo Awards", "Privacy policy of the Tuzo Awards demo site."),
  component: () => <LegalPage slug="privacy-policy" />,
});
