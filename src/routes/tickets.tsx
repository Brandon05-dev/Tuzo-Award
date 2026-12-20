import { createFileRoute } from "@tanstack/react-router";

import { TicketsPage } from "@/features/tuzo/pages/tickets";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/tickets")({
  head: () =>
    seo(
      "Tickets | Tuzo Awards",
      "Tickets for Tuzo Awards Night, Saturday 12 December 2026, Nairobi.",
    ),
  component: TicketsPage,
});
