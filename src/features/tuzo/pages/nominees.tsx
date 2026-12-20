import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { nominees as allNominees } from "../nominees";
import featured from "../content/featured.json";
import { Flag, NominateBand, NomineeCard, PageHero, Portrait, Section } from "../components";
import { categories, categoryTitle, countryNames, stages, type Nominee } from "../site";
import { inputClass } from "../ui";

const nominees = [...allNominees].sort((a, b) => a.name.localeCompare(b.name, "en"));
const countryOptions = [...new Set(nominees.map((nominee) => nominee.country))].sort();
const PAGE = 30;
const countPeople = (test: (nominee: Nominee) => boolean) =>
  new Set(nominees.filter(test).map((item) => `${item.name}|${item.company}`.toLowerCase())).size;
const peopleCount = countPeople(() => true);
const spotlight = (featured as Nominee[]).slice(0, 3);

export function NomineesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [stage, setStage] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const found = useMemo(() => {
    const text = query.trim().toLowerCase();
    const matches = nominees.filter(
      (nominee) =>
        (!category || nominee.category === category) &&
        (!country || nominee.country === country) &&
        (!stage || nominee.stage === stage) &&
        (!text || `${nominee.name} ${nominee.company}`.toLowerCase().includes(text)),
    );
    // Some people are entered in several categories; show each person once.
    const people = new Set<string>();
    return matches.filter((nominee) => {
      const person = `${nominee.name}|${nominee.company}`.toLowerCase();
      return !people.has(person) && people.add(person);
    });
  }, [query, category, country, stage]);

  const change = (set: (value: string) => void) => (value: string) => {
    set(value);
    setLimit(PAGE);
  };

  const filters = [
    {
      label: "Category",
      all: "All categories",
      value: category,
      set: change(setCategory),
      options: categories.map((item) => [item.slug, item.title] as const),
    },
    {
      label: "Stage",
      all: "All stages",
      value: stage,
      set: change(setStage),
      options: stages.map((item) => [item.name, item.name] as const),
    },
  ];

  return (
    <>
      <PageHero
        title="Meet the 2026 nominees."
        aside={
          <div className="flex flex-wrap gap-3">
            <Link to="/vote" className="btn btn-gold">
              Vote for a nominee
            </Link>
            <Link to="/trending" className="btn btn-line-light">
              Trending nominees
            </Link>
          </div>
        }
      >
        {peopleCount} founders, creators and business leaders from {countryOptions.length}{" "}
        countries. Voting runs until 6 December, and winners are announced in Nairobi on 12 December
        2026.
      </PageHero>
      <Section tone="cream" className="space-y-8 lg:space-y-10">
        <div>
          <h2 className="text-lg sm:text-xl">In the spotlight</h2>
          <ul className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
            {spotlight.map((nominee) => (
              <li key={nominee.id} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
                <Link
                  to="/nominees/$id"
                  params={{ id: nominee.id }}
                  className="group grid h-full grid-cols-[6.5rem_minmax(0,1fr)] overflow-hidden rounded-xl bg-ink text-white sm:grid-cols-[8rem_minmax(0,1fr)]"
                >
                  <Portrait nominee={nominee} className="aspect-auto size-full bg-gold text-ink" />
                  <span className="flex min-w-0 flex-col p-4">
                    <span className="text-xs font-semibold text-gold">
                      {categoryTitle(nominee.category)}
                    </span>
                    <span className="mt-1 font-display text-base font-bold leading-snug group-hover:underline">
                      {nominee.name}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs text-white/75">
                      {nominee.company}
                    </span>
                    <span className="mt-auto flex items-center gap-2 pt-3 text-xs">
                      <Flag code={nominee.country} /> {countryNames[nominee.country]},{" "}
                      {nominee.stage}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg sm:text-xl">Browse by country</h2>
          <div role="group" aria-label="Country" className="mt-4 flex flex-wrap gap-2">
            {["", ...countryOptions].map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={country === code}
                onClick={() => change(setCountry)(code)}
                className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-md border px-3 font-medium transition-colors ${country === code ? "border-ink bg-ink text-white" : "border-border bg-white hover:border-ink"}`}
              >
                {code ? <Flag code={code} /> : null}
                {code ? countryNames[code] : "All countries"}
                <span className="text-xs tabular-nums opacity-65">
                  {code ? countPeople((nominee) => nominee.country === code) : peopleCount}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Section>
      <Section>
        <div className="panel grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.6fr_1.4fr_1fr]">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Name or company</span>
            <span className="relative block">
              <Search
                aria-hidden="true"
                className="absolute left-3.5 top-3.5 size-5 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                placeholder="Search nominees"
                onChange={(event) => change(setQuery)(event.target.value)}
                className={`${inputClass} pl-11`}
              />
            </span>
          </label>
          {filters.map((filter) => (
            <label key={filter.label} className="block">
              <span className="mb-1.5 block text-sm font-semibold">{filter.label}</span>
              <select
                value={filter.value}
                onChange={(event) => filter.set(event.target.value)}
                className={inputClass}
              >
                <option value="">{filter.all}</option>
                {filter.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-semibold">
            {found.length} {found.length === 1 ? "nominee" : "nominees"}
            {country ? ` from ${countryNames[country]}` : ""}
          </p>
          {query || category || country || stage ? (
            <button
              type="button"
              onClick={() => {
                for (const reset of [setQuery, setCategory, setCountry, setStage]) reset("");
                setLimit(PAGE);
              }}
              className="cursor-pointer font-semibold underline underline-offset-4"
            >
              Clear filters
            </button>
          ) : null}
        </div>
        {found.length ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {found.slice(0, limit).map((nominee) => (
              <NomineeCard key={nominee.id} nominee={nominee} showCategory />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-sm bg-cream p-10 text-center text-base">
            No nominee matches that search. Try part of their name or company.
          </p>
        )}
        {found.length > limit ? (
          <div className="mt-10 text-center">
            <button
              type="button"
              className="btn btn-ink cursor-pointer"
              onClick={() => setLimit(limit + PAGE)}
            >
              Show more nominees
            </button>
          </div>
        ) : null}
      </Section>
      <NominateBand />
    </>
  );
}
