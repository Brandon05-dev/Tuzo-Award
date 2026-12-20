import { createFileRoute, notFound } from "@tanstack/react-router";

import { CategoryPage } from "@/features/tuzo/pages/categories";
import { categories } from "@/features/tuzo/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = categories.find((item) => item.slug === params.slug);
    if (!category) throw notFound();
    return category;
  },
  head: ({ loaderData }) =>
    loaderData ? seo(`${loaderData.title} | Tuzo Awards`, loaderData.description) : {},
  component: function CategoryRoute() {
    const { slug } = Route.useParams();
    return <CategoryPage key={slug} slug={slug} />;
  },
});
