import { useState } from "react";
import {
  ArrowRight,
  Globe,
  Sprout,
  TrendingUp,
  Trophy,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { categoryIcons } from "../category-icons";
import {
  Facts,
  Flag,
  NominateBand,
  NomineeCard,
  PageHero,
  Portrait,
  Section,
  SectionHead,
} from "../components";
import { nominees } from "../nominees";
import { categories, categoryTitle, countryNames, stages, type Stage } from "../site";
import { FlagshipAward } from "../sections";
import { inputClass } from "../ui";

const countIn = (slug: string) => nominees.filter((nominee) => nominee.category === slug).length;

const portraitsOf = (slug: string) =>
  nominees.filter((nominee) => nominee.category === slug).slice(0, 4);

export function CategoriesPage() {
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const shown = categories.filter((item) =>
    `${item.title} ${item.description}`.toLowerCase().includes(text),
  );
  return (
    <>
      <PageHero
        title="12 categories. Two winners each."
        aside={
          <Link to="/vote" className="btn btn-gold">
            Vote now
          </Link>
        }
      >
        Every category has a Rising and an Established winner, so new businesses compete with new
        businesses.
      </PageHero>
      <Section tone="cream">
        <FlagshipAward />
      </Section>
      <Section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead title="Find your category" />
          <input
            type="search"
            aria-label="Search categories"
            placeholder="Try health, software or fashion"
            value={query}
            onChange={(change) => setQuery(change.target.value)}
            className={`${inputClass} sm:max-w-xs`}
          />
        </div>
        {shown.length ? (
          <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {shown.map((category) => {
              const Icon = categoryIcons[categories.indexOf(category)] ?? Trophy;
              return (
                <li key={category.slug}>
                  <Link
                    to="/categories/$slug"
                    params={{ slug: category.slug }}
                    className="panel group flex h-full flex-col p-4 sm:p-5 transition-colors hover:border-ink"
                  >
                    <span className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-cream text-gold-deep transition-colors group-hover:bg-gold group-hover:text-ink">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="text-base leading-snug">{category.title}</h3>
                    </span>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground sm:line-clamp-none sm:text-base">
                      {category.description}
                    </p>
                    <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
                      <span className="flex flex-wrap items-center gap-y-1.5">
                        {portraitsOf(category.slug)
                          .slice(0, 3)
                          .map((nominee) => (
                            <Portrait
                              key={nominee.id}
                              nominee={nominee}
                              className="-ml-2 aspect-square size-8 rounded-full text-[0.6875rem] ring-2 ring-white first:ml-0"
                            />
                          ))}
                        <span className="ml-2.5 text-xs font-semibold">
                          {countIn(category.slug)} nominees
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="hidden size-4 transition-transform group-hover:translate-x-1 sm:block motion-reduce:transition-none"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-7 rounded-lg bg-cream p-10 text-center">
            No category matches that. Try a broader word.
          </p>
        )}
      </Section>
      <Section tone="ink">
        <SectionHead dark title="Which stage are you?">
          Each category has two awards, so young companies never compete with established ones.
        </SectionHead>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {stages.map((stage) => (
            <div key={stage.name} className="rounded-xl bg-ink-soft p-6 sm:p-8">
              <h3 className="text-xl text-gold">{stage.name}</h3>
              <p className="mt-2 text-base leading-relaxed text-white/80">{stage.description}</p>
              <p className="mt-4 font-semibold">
                {nominees.filter((nominee) => nominee.stage === stage.name).length} nominees in 2026
              </p>
            </div>
          ))}
        </div>
      </Section>
      <NominateBand />
    </>
  );
}

export function CategoryPage({ slug }: { slug: string }) {
  const [stage, setStage] = useState<Stage>("Rising");
  const category = categories.find((item) => item.slug === slug);
  const inCategory = nominees.filter((nominee) => nominee.category === slug);
  const shown = inCategory.filter((nominee) => nominee.stage === stage);
  const codes = [...new Set(inCategory.map((nominee) => nominee.country))];
  return (
    <>
      <PageHero title={categoryTitle(slug)}>{category?.description}</PageHero>
      <Section tone="cream" className="py-8! sm:py-10!">
        <Facts
          items={[
            ["Nominees", String(inCategory.length), UsersRound],
            ...stages.map(
              ({ name }) =>
                [
                  name,
                  String(inCategory.filter((item) => item.stage === name).length),
                  name === "Established" ? TrendingUp : Sprout,
                ] as [string, string, LucideIcon],
            ),
            [
              "Countries",
              <span key="flags" className="flex flex-wrap gap-2">
                {codes.map((code) => (
                  <span key={code}>
                    <Flag code={code} className="h-4 w-auto" />
                    <span className="sr-only">{countryNames[code]}</span>
                  </span>
                ))}
              </span>,
              Globe,
            ],
          ]}
        />
      </Section>
      <Section>
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Stage">
          {stages.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={stage === name}
              onClick={() => setStage(name)}
              className={`btn cursor-pointer ${stage === name ? "btn-ink" : "btn-line"}`}
            >
              {name}
            </button>
          ))}
          <Link to="/vote" search={{ category: slug }} className="btn btn-gold sm:ml-auto">
            Vote in this category
          </Link>
        </div>
        <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
          {stages.find((item) => item.name === stage)?.description}
        </p>
        <p aria-live="polite" className="mt-2 font-semibold">
          {shown.length} nominees, listed A–Z
        </p>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {shown.map((nominee) => (
            <NomineeCard key={nominee.id} nominee={nominee} />
          ))}
        </div>
      </Section>
      <Section tone="ink">
        <h2 className="text-xl sm:text-2xl">Other categories</h2>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {categories
            .filter((item) => item.slug !== slug)
            .map((item) => (
              <li key={item.slug}>
                <Link
                  to="/categories/$slug"
                  params={{ slug: item.slug }}
                  className="block border border-ink-line px-4 py-2.5 hover:border-gold hover:text-gold"
                >
                  {item.title}
                </Link>
              </li>
            ))}
        </ul>
      </Section>
    </>
  );
}
