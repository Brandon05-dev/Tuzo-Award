import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/features/tuzo/pages/legal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms-of-use")({
  head: () => seo("Terms of use | Tuzo Awards", "Terms of use of the Tuzo Awards demo site."),
  component: () => <LegalPage slug="terms-of-use" />,
});
