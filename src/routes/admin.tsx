import { createFileRoute } from "@tanstack/react-router";

import { AdminPage } from "@/features/tuzo/pages/admin";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { view?: string } =>
    typeof search["view"] === "string" ? { view: search["view"] } : {},
  head: () => ({
    meta: [{ title: "Admin | Tuzo Awards" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: function AdminRoute() {
    return <AdminPage view={Route.useSearch().view ?? "overview"} />;
  },
});
