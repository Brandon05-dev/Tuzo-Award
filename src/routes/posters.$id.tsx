import { createFileRoute, notFound } from "@tanstack/react-router";

import { nomineeById } from "@/features/tuzo/nominees";
import { PostersPage } from "@/features/tuzo/pages/posters";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/posters/$id")({
  loader: ({ params }) => {
    const nominee = nomineeById.get(params.id);
    if (!nominee) throw notFound();
    return { nominee };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(
          `Posters for ${loaderData.nominee.name} | Tuzo Awards`,
          `Download nominee and voting posters for ${loaderData.nominee.name}, Tuzo Awards 2026.`,
        )
      : {},
  component: function PostersRoute() {
    const { nominee } = Route.useLoaderData();
    return <PostersPage key={nominee.id} nominee={nominee} />;
  },
});
