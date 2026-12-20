import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/features/tuzo/pages/contact";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () =>
    seo(
      "Contact | Tuzo Awards",
      "Get in touch with the Tuzo team about nominations, sponsorship or Awards Night.",
    ),
  component: ContactPage,
});
