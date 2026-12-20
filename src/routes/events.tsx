import { createFileRoute } from "@tanstack/react-router";

import { EventsPage } from "@/features/tuzo/pages/events";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/events")({
  head: () =>
    seo(
      "Tuzo Awards Night 2026 | Tuzo Awards",
      "Built Here: Saturday 12 December 2026 at Kilele Hall, Nairobi.",
    ),
  component: EventsPage,
});
