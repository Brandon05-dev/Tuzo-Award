import { createFileRoute } from "@tanstack/react-router";

import { PortalPage } from "@/features/tuzo/pages/portal";

export const Route = createFileRoute("/portal")({
  validateSearch: (search: Record<string, unknown>): { view?: string } =>
    typeof search["view"] === "string" ? { view: search["view"] } : {},
  head: () => ({
    meta: [
      { title: "Nominee portal | Tuzo Awards" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: function PortalRoute() {
    const { view = "" } = Route.useSearch();
    const navigate = Route.useNavigate();
    return (
      <PortalPage view={view} onOpen={() => void navigate({ search: { view: "overview" } })} />
    );
  },
});
