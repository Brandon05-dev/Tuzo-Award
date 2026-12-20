import { createFileRoute, notFound } from "@tanstack/react-router";

import { nomineeById } from "@/features/tuzo/nominees";
import { NomineePage } from "@/features/tuzo/pages/nominee";
import { loadProfile } from "@/features/tuzo/profiles";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nominees/$id")({
  loader: async ({ params }) => {
    const nominee = nomineeById.get(params.id);
    if (!nominee) throw notFound();
    return { nominee, profile: await loadProfile(nominee) };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(
          `${loaderData.nominee.name} | Tuzo Awards nominee`,
          `${loaderData.nominee.name}, ${loaderData.nominee.company}. Nominee, Tuzo Awards 2026.`,
        )
      : {},
  component: function NomineeRoute() {
    const { nominee, profile } = Route.useLoaderData();
    return <NomineePage key={nominee.id} nominee={nominee} profile={profile} />;
  },
});
