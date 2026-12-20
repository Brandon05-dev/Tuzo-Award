import { createFileRoute } from "@tanstack/react-router";

import { CategoriesPage } from "@/features/tuzo/pages/categories";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/categories/")({
  head: () =>
    seo(
      "Award categories | Tuzo Awards",
      "The 12 Tuzo award categories, each with a Rising and an Established winner.",
    ),
  component: CategoriesPage,
});
