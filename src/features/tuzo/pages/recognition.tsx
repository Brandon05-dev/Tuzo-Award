import { ArrowRight, Check, Eye, HeartHandshake, Trophy } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { itemIcons, pillarIcons } from "../category-icons";
import { NominateBand, PageHero, Section } from "../components";
import { pillars } from "../site";

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

const lines = [
  [Trophy, "Winning", "opens doors."],
  [Eye, "Being seen", "brings customers."],
  [HeartHandshake, "Mentoring", "keeps the business growing after the night."],
] as const;

export function RecognitionPage() {
  return (
    <>
      <PageHero
        title="Beyond recognition."
        aside={
          <div className="flex flex-wrap gap-3">
            <Link to="/nominate" className="btn btn-gold">
              Nominate a founder
            </Link>
            <Link to="/award-process" className="btn btn-line-light">
              How winners are chosen
            </Link>
          </div>
        }
      >
        Every Tuzo nominee is seen, meets new people and gets the judges' notes. Every winner gets a
        year of help to grow.
      </PageHero>

      <nav aria-label="What winners receive" className="border-b border-border bg-white">
        <ul className="shell grid grid-cols-2 gap-2 py-5 sm:gap-3 lg:grid-cols-4">
          {pillars.map((pillar, index) => {
            const Icon = pillarIcons[index] ?? Trophy;
            return (
              <li key={pillar.title}>
                <a
                  href={`#${anchor(pillar.title)}`}
                  className="flex h-full min-h-14 items-center gap-3 rounded-lg border border-border px-4 py-3 font-semibold leading-snug transition-colors hover:border-ink hover:bg-cream"
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-gold-deep" />
                  {pillar.title}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {pillars.map((pillar, index) => {
        const Icon = pillarIcons[index] ?? Trophy;
        const flip = index % 2 === 1;
        return (
          <Section
            key={pillar.title}
            id={anchor(pillar.title)}
            tone={flip ? "cream" : "white"}
            className="lg:py-16!"
          >
            <div
              className={`grid overflow-hidden rounded-xl shadow-[0_16px_48px_oklch(0.235_0.045_265/12%)] ${flip ? "lg:grid-cols-[minmax(0,1fr)_24rem]" : "lg:grid-cols-[24rem_minmax(0,1fr)]"}`}
            >
              <div
                className={`relative flex flex-col overflow-hidden p-6 sm:p-9 ${flip ? "bg-gold lg:order-last" : "bg-ink text-white"}`}
              >
                <Icon
                  aria-hidden="true"
                  strokeWidth={1}
                  className={`absolute -bottom-8 -right-8 size-44 lg:size-56 ${flip ? "text-ink/15" : "text-white/10"}`}
                />
                <span
                  className={`flex size-14 items-center justify-center rounded-lg ${flip ? "bg-ink text-gold" : "bg-gold text-ink"}`}
                >
                  <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
                </span>
                <h2 className="relative mt-6 text-2xl leading-tight sm:text-3xl">{pillar.title}</h2>
                <p
                  className={`relative mt-3 max-w-md leading-relaxed ${flip ? "" : "text-white/80"}`}
                >
                  {pillar.summary}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-border">
                {pillar.items.map(([title, text], place) => {
                  const ItemIcon = itemIcons[index]?.[place] ?? Check;
                  return (
                    <div
                      key={title}
                      className="group bg-white p-4 transition-colors hover:bg-cream sm:p-8"
                    >
                      <dt className="font-display text-lg font-bold leading-snug">
                        <span className="mb-4 flex size-11 items-center justify-center rounded-md bg-cream text-gold-deep transition-colors group-hover:bg-gold group-hover:text-ink">
                          <ItemIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                        </span>
                        {title}
                      </dt>
                      <dd className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {text}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </Section>
        );
      })}

      <Section tone="ink">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-2xl text-2xl leading-tight sm:text-3xl">
            An award is the start, not the end.
          </h2>
          <Link to="/about" className="btn btn-line-light self-start lg:self-auto">
            About Tuzo <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {lines.map(([Icon, word, rest]) => (
            <li key={word} className="rounded-xl border border-ink-line bg-ink-soft p-6 sm:p-7">
              <Icon aria-hidden="true" className="size-7 text-gold" strokeWidth={1.75} />
              <p className="mt-5 font-display text-xl font-bold">{word}</p>
              <p className="mt-1 text-white/80">{rest}</p>
            </li>
          ))}
        </ul>
      </Section>
      <NominateBand />
    </>
  );
}
