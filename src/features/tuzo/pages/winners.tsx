import { useState } from "react";
import { Search, Trophy } from "lucide-react";

import winners from "../content/winners.json";
import { NominateBand, PageHero, Section } from "../components";
import { nomineeById } from "../nominees";
import { awardKey } from "../operations";
import { categories, event, stages } from "../site";
import { useStore } from "../store";
import { inputClass, WithIcon } from "../ui";

type Person = { name: string; company: string };

const initials = (name: string) =>
  name
    .replace(/^Dr\. /, "")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

const everyone = winners.flatMap(({ year, groups }) =>
  groups.flatMap((group) => group.people.map((person) => ({ ...person, year }))),
);

function People({ people }: { people: (Person & { year?: number })[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {people.map((person, index) => (
        <li
          key={index}
          className="group flex flex-col gap-3 rounded-xl border border-border bg-white p-4 transition-colors hover:border-ink sm:flex-row sm:items-center sm:gap-4"
        >
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cream font-display font-bold text-gold-deep transition-colors group-hover:bg-gold group-hover:text-ink"
          >
            {initials(person.name)}
          </span>
          <span className="min-w-0">
            <span className="block font-display font-bold leading-snug">{person.name}</span>
            <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
              {person.company}
            </span>
            {person.year ? (
              <span className="mt-1 block text-sm font-semibold text-gold-deep">{person.year}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Shown once the Tuzo team publishes this year's winners from the admin. */
function NewWinners() {
  const { published, winners: chosen } = useStore();
  const decided = categories
    .map((category) => ({
      category,
      people: stages.flatMap(({ name }) => {
        const person = nomineeById.get(chosen[awardKey(category.slug, name)] ?? "");
        return person ? [{ stage: name, person }] : [];
      }),
    }))
    .filter(({ people }) => people.length);
  if (!published || !decided.length) return null;
  return (
    <section className="bg-ink text-white">
      <div className="shell py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gold text-ink">
              <Trophy aria-hidden="true" className="size-7" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-2xl leading-tight sm:text-3xl">The 2026 winners</h2>
              <p className="text-white/75">{event.name}</p>
            </div>
          </div>
          <p className="rounded-lg border border-gold px-4 py-2 font-semibold text-gold">
            Demo results, not real winners
          </p>
        </div>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {decided.map(({ category, people }) => (
            <li
              key={category.slug}
              className="rounded-xl border border-ink-line bg-ink-soft p-5 sm:p-6"
            >
              <h3 className="text-lg leading-snug text-gold">{category.title}</h3>
              <dl className="mt-4 space-y-4">
                {people.map(({ stage, person }) => (
                  <div key={stage}>
                    <dt className="text-sm text-white/65">{stage}</dt>
                    <dd className="font-display text-lg font-bold leading-snug">
                      {person.name}
                      <span className="block font-sans text-sm font-normal text-white/75">
                        {person.company}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WinnersPage() {
  const [year, setYear] = useState(winners[0]?.year);
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const groups = winners.find((item) => item.year === year)?.groups ?? [];
  const total = groups.reduce((sum, group) => sum + group.people.length, 0);
  const found = everyone.filter((person) =>
    `${person.name} ${person.company}`.toLowerCase().includes(text),
  );
  return (
    <>
      <PageHero
        title="The founders who won before."
        aside={
          <dl className="flex gap-8">
            {[
              ["Winners", everyone.length],
              ["Award years", winners.length],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse border-l-4 border-gold pl-4">
                <dt className="text-sm text-white/80">{label}</dt>
                <dd className="font-display text-3xl font-extrabold leading-none">{value}</dd>
              </div>
            ))}
          </dl>
        }
      >
        Every Tuzo Awards winner since the first edition in 2024. All names are made up for this
        demo.
      </PageHero>
      <NewWinners />
      <Section tone="cream">
        <div className="sm:max-w-md">
          <WithIcon Icon={Search}>
            <input
              type="search"
              aria-label="Search every winner"
              placeholder="Search every winner by name or company"
              value={query}
              onChange={(change) => setQuery(change.target.value)}
              className={`${inputClass} pl-11`}
            />
          </WithIcon>
        </div>
        {text ? (
          <div className="mt-8">
            <h2 aria-live="polite" className="mb-5 text-xl sm:text-2xl">
              {found.length} {found.length === 1 ? "winner" : "winners"} found
            </h2>
            {found.length ? (
              <People people={found} />
            ) : (
              <p className="rounded-xl bg-white p-10 text-center">
                No winner matches that. Try part of a name.
              </p>
            )}
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Award year"
              className="mt-6 flex overflow-x-auto rounded-xl bg-ink text-white [scrollbar-width:thin]"
            >
              {winners.map((item) => {
                const on = item.year === year;
                return (
                  <button
                    key={item.year}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setYear(item.year)}
                    className={`min-w-20 flex-1 cursor-pointer border-r border-ink-line px-4 py-4 font-display text-lg font-bold tabular-nums transition-colors last:border-r-0 sm:py-5 ${on ? "bg-gold text-ink" : "text-white/75 hover:bg-ink-soft hover:text-white"}`}
                  >
                    {item.year}
                  </button>
                );
              })}
            </div>
            <div
              key={year}
              className="mt-8 duration-300 animate-in fade-in motion-reduce:animate-none"
            >
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gold">
                  <Trophy aria-hidden="true" className="size-7" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="text-2xl leading-tight sm:text-3xl">{year} winners</h2>
                  <p className="text-muted-foreground">{total} founders recognised</p>
                </div>
              </div>
              {groups.map((group) => (
                <div key={group.label ?? "all"} className="mt-8">
                  {group.label ? (
                    <h3 className="mb-4 flex items-center gap-4 text-lg">
                      {group.label}
                      <span aria-hidden="true" className="h-px flex-1 bg-gold" />
                      <span className="text-sm font-semibold text-muted-foreground">
                        {group.people.length}
                      </span>
                    </h3>
                  ) : null}
                  <People people={group.people} />
                </div>
              ))}
            </div>
          </>
        )}
      </Section>
      <NominateBand />
    </>
  );
}
