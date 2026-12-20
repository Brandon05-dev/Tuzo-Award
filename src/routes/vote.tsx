import { createFileRoute } from "@tanstack/react-router";

import { VotePage } from "@/features/tuzo/pages/vote";
import { categories } from "@/features/tuzo/site";
import { seo } from "@/lib/seo";

type VoteSearch = { category?: string; nominee?: string };

export const Route = createFileRoute("/vote")({
  validateSearch: (search: Record<string, unknown>): VoteSearch => ({
    ...(categories.some((item) => item.slug === search["category"])
      ? { category: String(search["category"]) }
      : {}),
    ...(typeof search["nominee"] === "string" && search["nominee"]
      ? { nominee: search["nominee"] }
      : {}),
  }),
  head: () =>
    seo(
      "Vote | Tuzo Awards",
      "Vote for the young entrepreneurs and changemakers nominated for Tuzo 2026.",
    ),
  component: function VoteRoute() {
    const { category = "young-entrepreneur", nominee = "" } = Route.useSearch();
    const navigate = Route.useNavigate();
    return (
      <VotePage
        category={category}
        nomineeId={nominee}
        onCategory={(slug) =>
          void navigate({ search: { category: slug }, replace: true, resetScroll: false })
        }
        onSelect={(id) =>
          void navigate({
            search: id ? { category, nominee: id } : { category },
            replace: true,
            resetScroll: false,
          })
        }
      />
    );
  },
});
