import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/features/tuzo/pages/legal";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms-and-conditions")({
  head: () =>
    seo("Terms & conditions | Tuzo Awards", "Terms & conditions of the Tuzo Awards demo site."),
  component: () => <LegalPage slug="terms-and-conditions" />,
});
