import { useState } from "react";
import { Award, Flame, Globe, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";

import trending from "../content/trending.json";
import { Flag, NominateBand, NomineeCard, PageHero, Portrait, Section } from "../components";
import { nomineeById } from "../nominees";
import { categories, categoryTitle, countryNames } from "../site";
import { Field, inputClass, WithIcon } from "../ui";

const list = trending.flatMap((id) => nomineeById.get(id) ?? []);
const countryOptions = [...new Set(list.map((nominee) => nominee.country))].sort();

export function TrendingPage() {
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const shown = list.filter(
    (nominee) =>
      (!category || nominee.category === category) && (!country || nominee.country === country),
  );
  return (
    <>
      <PageHero title="Trending nominees">
        The nominees drawing the most votes over the last seven days, across every category and
        country. Vote counts stay private until the results are announced.
      </PageHero>
      <Section tone="cream">
        <div className="grid gap-4 rounded-xl bg-white p-5 shadow-[0_12px_36px_oklch(0.235_0.045_265/9%)] sm:grid-cols-2 sm:p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <Field label="Category">
            {(props) => (
              <WithIcon Icon={Award}>
                <select
                  {...props}
                  value={category}
                  onChange={(change) => setCategory(change.target.value)}
                  className={`${inputClass} cursor-pointer pl-11`}
                >
                  <option value="">All categories</option>
                  {categories.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </WithIcon>
            )}
          </Field>
          <Field label="Country">
            {(props) => (
              <WithIcon Icon={Globe}>
                <select
                  {...props}
                  value={country}
                  onChange={(change) => setCountry(change.target.value)}
                  className={`${inputClass} cursor-pointer pl-11`}
                >
                  <option value="">All countries</option>
                  {countryOptions.map((code) => (
                    <option key={code} value={code}>
                      {countryNames[code]}
                    </option>
                  ))}
                </select>
              </WithIcon>
            )}
          </Field>
          <p
            aria-live="polite"
            className="flex h-12 items-center gap-2.5 rounded-lg bg-ink px-5 font-semibold text-white sm:col-span-2 lg:col-span-1"
          >
            <TrendingUp aria-hidden="true" className="size-5 text-gold" />
            {shown.length} trending
          </p>
        </div>
        {shown.length ? (
          <>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {shown.slice(0, 3).map((nominee) => (
                <li
                  key={nominee.id}
                  className="group flex flex-col overflow-hidden rounded-xl bg-ink text-white shadow-[0_16px_40px_oklch(0.235_0.045_265/20%)]"
                >
                  <Link
                    to="/nominees/$id"
                    params={{ id: nominee.id }}
                    className="relative block overflow-hidden"
                  >
                    <Portrait
                      nominee={nominee}
                      className="aspect-[4/3] object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none md:aspect-square"
                    />
                    <span className="absolute left-0 top-4 flex items-center gap-2 rounded-r-md bg-gold px-3 py-1.5 text-sm font-semibold text-ink">
                      <Flame aria-hidden="true" className="size-4" /> Trending now
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col border-t-4 border-gold p-5 sm:p-6">
                    <h2 className="flex items-start justify-between gap-3 text-xl leading-snug">
                      {nominee.name}
                      <Flag code={nominee.country} className="mt-1 h-5" />
                    </h2>
                    <p className="mt-0.5 text-white/75">{nominee.company}</p>
                    <p className="mt-3 text-sm text-gold">{categoryTitle(nominee.category)}</p>
                    <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                      <Link
                        to="/vote"
                        search={{ category: nominee.category, nominee: nominee.id }}
                        className="btn btn-gold flex-1"
                      >
                        Vote
                      </Link>
                      <Link
                        to="/nominees/$id"
                        params={{ id: nominee.id }}
                        className="btn btn-line-light flex-1"
                      >
                        Profile
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
              {shown.slice(3).map((nominee) => (
                <li key={nominee.id}>
                  <NomineeCard nominee={nominee} showCategory />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-6 rounded-xl bg-white p-10 text-center">
            Nobody is trending there this week. Try another category or country.
          </p>
        )}
      </Section>
      <NominateBand />
    </>
  );
}
