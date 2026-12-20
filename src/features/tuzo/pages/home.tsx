import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Gift,
  Globe,
  MapPin,
  PenLine,
  ShieldCheck,
  Smartphone,
  Star,
  Ticket,
  Trophy,
  UserRound,
  UsersRound,
  Wallet,
  Vote as VoteIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { categoryIcons, itemIcons, pillarIcons } from "../category-icons";
import featuredData from "../content/featured.json";
import {
  Countdown,
  EventStatus,
  Flag,
  NominateBand,
  Portrait,
  Section,
  SectionHead,
  TicketButton,
  useEventPhase,
} from "../components";
import { nominees } from "../nominees";
import { places } from "../places";
import {
  categories,
  countries,
  event,
  pillars,
  processSummary,
  programme,
  stages,
  voteRates,
  type Nominee,
} from "../site";
import { CallForNominations, Impact, NomineeSpotlight } from "../sections";
import { money } from "../store";
import { Field, inputClass } from "../ui";
import { NewsGrid } from "./media";

const featured = featuredData as Nominee[];
/** Moves the hero's background photo on every six seconds. */
function useSlides(count: number) {
  const [{ active, previous }, set] = useState({ active: 0, previous: -1 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Fetch the next photo early, so the cross-fade never shows a blank.
    new Image().src = places[(active + 1) % count]?.src ?? "";
    const timer = window.setTimeout(
      () => set((now) => ({ active: (now.active + 1) % count, previous: now.active })),
      6000,
    );
    return () => window.clearTimeout(timer);
  }, [active, count]);
  return { active, previous };
}

function Hero() {
  const { active, previous } = useSlides(places.length);
  const place = places[active];
  const last = places[previous];
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="absolute inset-0">
        {last ? (
          <img
            key={`${last.code}-out`}
            src={last.src}
            alt=""
            className="absolute inset-0 size-full scale-[1.08] object-cover"
          />
        ) : null}
        {place ? (
          <img
            key={place.code}
            src={place.src}
            alt=""
            width={1600}
            height={900}
            className="hero-slide absolute inset-0 size-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-ink/75" />
      </div>
      <div className="shell relative grid items-center gap-8 pt-10 sm:pt-12 md:grid-cols-[1fr_15rem] lg:grid-cols-[1fr_20rem]">
        <div className="pb-10 sm:pb-12">
          <h1 className="rise max-w-2xl text-[clamp(2rem,3.9vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
            Young Africans, <span className="text-gold">building here.</span>
          </h1>
          <p className="rise mt-4 max-w-xl leading-relaxed text-white/85 [animation-delay:120ms]">
            The Tuzo Awards celebrate young entrepreneurs and changemakers in 12 categories, at
            Rising and Established stages, across 8 African countries.
          </p>
          <div className="rise mt-6 flex flex-wrap gap-3 [animation-delay:240ms]">
            <Link to="/vote" className="btn btn-gold">
              Vote now <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/nominate" className="btn btn-line-light">
              Nominate a founder
            </Link>
          </div>
        </div>
        <div className="relative hidden self-end md:block">
          <span
            aria-hidden="true"
            className="slant absolute inset-x-0 bottom-0 top-[14%] bg-ink-line"
          />
          <img
            src="/images/trophy.webp"
            alt="The Tuzo Awards trophy: a polished gold star carried on swept gold wings, on a round glossy black base"
            width={401}
            height={659}
            className="rise relative mx-auto h-[22rem] w-auto lg:h-[25rem]"
          />
        </div>
      </div>
    </section>
  );
}

/** The next event: a ticket-like card lying across the bottom edge of the hero. */
function EventBanner() {
  const phase = useEventPhase();
  return (
    <section aria-label={event.name} className="relative bg-white">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div className="shell relative">
        <div className="rise grid overflow-hidden rounded-xl bg-white shadow-[0_16px_48px_oklch(0.235_0.045_265/18%)] ring-1 ring-border [animation-delay:400ms] lg:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div className="flex items-center gap-4 p-5 sm:p-6 lg:col-span-2">
            <p className="flex size-[4.75rem] shrink-0 flex-col items-center justify-center rounded-lg bg-gold text-center leading-none text-ink sm:size-[5.5rem]">
              <span className="font-display text-3xl font-extrabold sm:text-4xl">12</span>
              <span className="mt-1 text-xs font-semibold">Dec 2026</span>
            </p>
            <div className="min-w-0">
              <h2 className="text-lg leading-snug sm:text-xl">{event.name}</h2>
              <p className="font-semibold text-gold-deep">{event.theme}</p>
              <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin aria-hidden="true" className="size-4 shrink-0" /> {event.venue}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="size-4 shrink-0" /> {event.time}
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-col items-stretch justify-center gap-4 border-t border-dashed border-input p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6 lg:border-l lg:border-t-0">
            {phase === "before" ? <Countdown /> : <EventStatus />}
            <TicketButton className="btn-ink shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The flags of the participating countries, passing in one unbroken line. */
function FlagSlideshow() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0">
      {countries.map((country) => (
        <li key={country.code} className="flex shrink-0 flex-col items-center gap-3 px-5 sm:px-8">
          <img
            src={`/flags/${country.code}.svg`}
            alt=""
            width={120}
            height={80}
            className="h-14 w-[5.25rem] rounded-md object-cover shadow-md ring-1 ring-black/10 transition-transform duration-300 hover:scale-110 motion-reduce:transition-none sm:h-[4.5rem] sm:w-[6.75rem]"
          />
          <span className="whitespace-nowrap text-sm font-semibold">{country.name}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-label="Participating countries"
      className="border-b border-border bg-white py-8 sm:py-10"
    >
      <div className="flex items-center justify-center gap-4 px-5 text-center">
        <span aria-hidden="true" className="slant hidden h-2 w-12 bg-gold sm:block" />
        <h2 className="text-lg sm:text-xl">Tuzo runs in 8 African countries</h2>
        <span aria-hidden="true" className="slant hidden h-2 w-12 bg-gold sm:block" />
      </div>
      <div className="marquee mt-6 overflow-hidden motion-reduce:overflow-x-auto sm:mt-8">
        <div className="marquee-track flex w-max py-2">
          {row(false)}
          <div className="contents motion-reduce:hidden">{row(true)}</div>
        </div>
      </div>
    </section>
  );
}

/** Pick a category to see what it covers and who is in it. */
function CategoryExplorer() {
  const [slug, setSlug] = useState(categories[0]?.slug ?? "");
  const category = categories.find((item) => item.slug === slug);
  const Icon = categoryIcons[categories.findIndex((item) => item.slug === slug)] ?? Trophy;
  const inside = nominees.filter((nominee) => nominee.category === slug);
  const split = stages.map((stage) => ({
    name: stage.name,
    count: inside.filter((nominee) => nominee.stage === stage.name).length,
  }));
  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[21rem_minmax(0,1fr)]">
      <ul className="flex snap-x gap-2 overflow-x-auto pb-4 [scrollbar-width:thin] lg:block lg:overflow-visible lg:rounded-l-xl lg:border lg:border-r-0 lg:border-border lg:bg-white lg:p-2">
        {categories.map((item, index) => {
          const RowIcon = categoryIcons[index] ?? Trophy;
          const on = item.slug === slug;
          return (
            <li key={item.slug} className="shrink-0 snap-start">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSlug(item.slug)}
                className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md border px-3.5 text-left font-medium whitespace-nowrap transition-colors lg:border-transparent lg:px-3 lg:whitespace-normal ${on ? "border-ink bg-ink text-white" : "border-border bg-white hover:bg-cream"}`}
              >
                <RowIcon
                  aria-hidden="true"
                  className={`size-[1.125rem] shrink-0 ${on ? "text-gold" : "text-gold-deep"}`}
                />
                {item.title}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col overflow-hidden rounded-xl bg-ink text-white lg:rounded-l-none">
        <div
          key={slug}
          className="flex flex-1 flex-col p-5 duration-300 animate-in fade-in sm:p-8 lg:p-10"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gold text-ink">
              <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
            </span>
            <div>
              <h3 className="text-xl sm:text-2xl">{category?.title}</h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-white/80">
                {category?.description}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
              {split.map((stage, index) => (
                <span
                  key={stage.name}
                  className={index ? "bg-white" : "bg-gold"}
                  style={{ flexGrow: stage.count }}
                />
              ))}
            </div>
            <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
              {split.map((stage, index) => (
                <div key={stage.name} className="flex items-center gap-2">
                  <dt className="flex items-center gap-2 text-white/80">
                    <span
                      aria-hidden="true"
                      className={`size-2.5 rounded-full ${index ? "bg-white" : "bg-gold"}`}
                    />
                    {stage.name}
                  </dt>
                  <dd className="font-bold">{stage.count}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {inside.slice(0, 4).map((nominee) => (
              <li key={nominee.id}>
                <Link
                  to="/nominees/$id"
                  params={{ id: nominee.id }}
                  className="group block overflow-hidden rounded-lg bg-ink-soft"
                >
                  <Portrait
                    nominee={nominee}
                    className="aspect-square bg-ink-soft text-gold lg:aspect-[4/5]"
                  />
                  <span className="relative block bg-ink-soft p-3">
                    <span className="line-clamp-1 font-semibold">{nominee.name}</span>
                    <span className="line-clamp-1 text-sm text-white/75">{nominee.company}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap gap-3 pt-7">
            <Link to="/vote" search={{ category: slug }} className="btn btn-gold">
              Vote in this category
            </Link>
            <Link to="/categories/$slug" params={{ slug }} className="btn btn-line-light">
              All {inside.length} nominees
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const processIcons = [PenLine, ShieldCheck, UsersRound, VoteIcon, Trophy];

/** The four things winners receive: pick one on the left, read it on the right. */
function Recognition() {
  const [active, setActive] = useState(0);
  const pillar = pillars[active];
  return (
    <Section tone="ink">
      <div className="grid items-stretch gap-8 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col">
          <h2 className="text-2xl leading-tight sm:text-3xl">More than a trophy.</h2>
          <p className="mt-4 leading-relaxed text-white/75">
            Every nominee is seen, meets new people and gets the judges' notes. Every winner gets a
            year of help to grow.
          </p>
          <div
            role="group"
            aria-label="What winners receive"
            className="mt-7 grid grid-cols-2 gap-2 lg:grid-cols-1"
          >
            {pillars.map((item, index) => {
              const Icon = pillarIcons[index] ?? Star;
              const on = index === active;
              return (
                <button
                  key={item.title}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(index)}
                  className={`group flex cursor-pointer flex-col items-start gap-2.5 rounded-lg border p-3.5 text-left font-semibold leading-snug transition-colors sm:flex-row sm:items-center ${on ? "border-gold bg-gold text-ink" : "border-ink-line text-white/85 hover:border-gold hover:text-white"}`}
                >
                  <Icon aria-hidden="true" className={`size-5 shrink-0 ${on ? "" : "text-gold"}`} />
                  {item.title}
                  <ArrowRight
                    aria-hidden="true"
                    className={`ml-auto hidden size-4 transition-[translate,opacity] lg:block ${on ? "" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
        <div className="relative flex flex-col overflow-hidden rounded-xl bg-white text-ink">
          <div className="relative overflow-hidden bg-cream px-5 py-6 sm:px-8 sm:py-7">
            <span
              aria-hidden="true"
              className="slant absolute -right-6 bottom-0 top-0 hidden w-44 bg-ink sm:block"
            />
            <img
              src="/images/trophy.webp"
              alt=""
              width={401}
              height={659}
              loading="lazy"
              className="absolute right-9 top-3 hidden h-56 w-auto sm:block"
            />
            <div
              key={active}
              className="relative max-w-md duration-300 animate-in fade-in slide-in-from-left-2 motion-reduce:animate-none"
            >
              <h3 className="text-xl sm:text-2xl">{pillar?.title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground sm:pr-10">
                {pillar?.summary}
              </p>
            </div>
          </div>
          <dl
            key={`list-${active}`}
            className="grid flex-1 grid-cols-2 gap-px bg-border duration-500 animate-in fade-in motion-reduce:animate-none"
          >
            {pillar?.items.map(([title, text], index) => {
              const Icon = itemIcons[active]?.[index] ?? Check;
              return (
                <div key={title} className="bg-white p-4 sm:p-7">
                  <dt className="font-display font-bold leading-snug">
                    <Icon aria-hidden="true" className="mb-3 size-6 text-gold-deep" />
                    {title}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</dd>
                </div>
              );
            })}
          </dl>
          <Link
            to="/have-it-all"
            className="flex items-center justify-between gap-4 border-t border-border px-5 py-4 font-semibold transition-colors hover:bg-gold sm:px-8"
          >
            Everything winners receive <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </Section>
  );
}

const quickVotes = [10, 25, 50, 100, 200];

/** A ballot paper that prices itself as the votes change. */
function VoteCalculator() {
  const [index, setIndex] = useState(0);
  const [votes, setVotes] = useState(25);
  const rate = voteRates[index];
  return (
    <div className="relative rounded-xl bg-ink text-white shadow-[0_20px_50px_oklch(0.235_0.045_265/28%)]">
      <div className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg sm:text-xl">What will my votes cost?</h3>
          {rate?.flag ? (
            <Flag code={rate.flag} className="h-6 w-auto" />
          ) : (
            <Globe aria-hidden="true" className="size-6 text-gold" />
          )}
        </div>
        <Field label="Voting from" className="mt-5">
          {(props) => (
            <select
              {...props}
              value={index}
              onChange={(change) => setIndex(Number(change.target.value))}
              className="h-12 w-full rounded-md border border-ink-line bg-ink-soft px-3.5 text-white"
            >
              {voteRates.map((item, position) => (
                <option key={item.label} value={position}>
                  {item.label}: {money(item.price, item.currency)} a vote
                </option>
              ))}
            </select>
          )}
        </Field>
        <div role="group" aria-label="Number of votes" className="mt-4 grid grid-cols-5 gap-2">
          {quickVotes.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={votes === count}
              onClick={() => setVotes(count)}
              className={`h-11 cursor-pointer rounded-md border font-semibold tabular-nums transition-colors ${votes === count ? "border-gold bg-gold text-ink" : "border-ink-line hover:border-gold"}`}
            >
              {count}
            </button>
          ))}
        </div>
        <label className="mt-4 block">
          <span className="sr-only">Number of votes, from 1 to 200</span>
          <input
            type="range"
            min={1}
            max={200}
            value={votes}
            onChange={(change) => setVotes(Number(change.target.value))}
            className="h-8 w-full cursor-pointer accent-gold"
          />
        </label>
      </div>
      <div aria-hidden="true" className="relative border-t-2 border-dashed border-ink-line">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-gold" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-gold" />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
        <p>
          <span className="block text-sm text-white/70 tabular-nums">
            {votes} {votes === 1 ? "vote" : "votes"}
          </span>
          <output className="block font-display text-3xl font-extrabold leading-tight tabular-nums text-gold sm:text-4xl">
            {money(votes * (rate?.price ?? 0), rate?.currency)}
          </output>
        </p>
        <Link to="/vote" className="btn btn-gold">
          Choose a nominee <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

const doors = [
  {
    to: "/vote",
    title: "Vote",
    text: "Browse the ballot and back the founders you believe in.",
    Icon: VoteIcon,
  },
  {
    to: "/nominate",
    title: "Nominate",
    text: "Put yourself or a founder you know forward for 2027.",
    Icon: Award,
  },
  {
    to: "/tickets",
    title: "Attend",
    text: "Get your seat for Awards Night in Nairobi.",
    Icon: Ticket,
  },
  {
    to: "/portal",
    title: "Nominee portal",
    text: "Already nominated? Run your campaign from here.",
    Icon: UserRound,
  },
] as const;

const action: Record<(typeof doors)[number]["to"], string> = {
  "/vote": "See the ballot",
  "/nominate": "Start a nomination",
  "/tickets": "Get tickets",
  "/portal": "Open the portal",
};

export function HomePage() {
  return (
    <>
      <Hero />
      <EventBanner />
      <CallForNominations />

      <FlagSlideshow />

      <Section className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="text-2xl leading-tight sm:text-3xl">Great businesses start young.</h2>
          <p className="mt-4 text-base leading-relaxed">
            The Tuzo Awards celebrate young entrepreneurs and changemakers who are building
            businesses and projects that make life better where they live. "Tuzo" is Swahili for
            "award".
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Anyone can nominate and anyone can vote. A panel of judges reads every entry, and every
            winner gets a year of mentoring. 2026 is the third edition.
          </p>
          <Link to="/about" className="btn btn-ink mt-7">
            About Tuzo
          </Link>
        </div>
        <div>
          <Impact />
        </div>
      </Section>

      <section aria-label="Take part" className="bg-cream">
        <ul className="shell grid grid-cols-2 gap-3 py-10 sm:gap-4 sm:py-14 lg:grid-cols-4">
          {doors.map(({ to, title, text, Icon }, index) => (
            <li key={to}>
              <Link
                to={to}
                className={`group relative flex h-full flex-col overflow-hidden rounded-xl p-4 shadow-[0_8px_24px_oklch(0.235_0.045_265/8%)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_oklch(0.235_0.045_265/18%)] motion-reduce:transition-none sm:p-6 ${index === 0 ? "bg-ink text-white" : "bg-white"}`}
              >
                <span
                  aria-hidden="true"
                  className="slant absolute -right-5 -top-3 h-20 w-24 bg-gold transition-[scale] duration-500 group-hover:scale-125 motion-reduce:transition-none sm:h-24 sm:w-32"
                />
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.6}
                  className="absolute right-4 top-4 size-6 text-ink sm:right-6 sm:top-5 sm:size-8"
                />
                <span className="mt-16 block font-display text-lg font-bold leading-snug sm:mt-20 sm:text-xl">
                  {title}
                </span>
                <span
                  className={`mt-1.5 block text-sm leading-relaxed ${index === 0 ? "text-white/75" : "text-muted-foreground"}`}
                >
                  {text}
                </span>
                <span
                  className={`mt-auto flex items-center gap-2 pt-5 text-sm font-semibold ${index === 0 ? "text-gold" : ""}`}
                >
                  {action[to]}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Section>
        <SectionHead
          title="This year's nominees"
          action={
            <Link to="/nominees" className="btn btn-line">
              See all nominees
            </Link>
          }
        >
          Founders from across the continent, in every category and at every stage.
        </SectionHead>
        <NomineeSpotlight people={featured.slice(6, 14)} />
      </Section>

      <Section tone="cream">
        <SectionHead title="12 categories. Two winners each.">
          Every category has a Rising and an Established winner, so new businesses compete with new
          businesses.
        </SectionHead>
        <CategoryExplorer />
      </Section>

      <Recognition />

      <Section>
        <SectionHead
          title="How winners are chosen."
          action={
            <Link to="/award-process" className="btn btn-line">
              See the full process
            </Link>
          }
        >
          From public nominations to the ceremony in Nairobi.
        </SectionHead>
        <ol className="relative mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">
          {processSummary.map(([title, text], index) => {
            const Icon = processIcons[index] ?? Trophy;
            const last = index === processSummary.length - 1;
            return (
              <li
                key={title}
                className={`group relative flex flex-col rounded-xl border p-4 transition-colors sm:p-6 ${last ? "col-span-2 border-ink bg-ink text-white lg:col-span-1" : "border-border bg-white hover:border-gold"}`}
              >
                {last ? null : (
                  <span
                    aria-hidden="true"
                    className="absolute top-12 left-full hidden h-0.5 w-5 bg-gold lg:block"
                  />
                )}
                <span className="flex items-center justify-between">
                  <span
                    className={`flex size-12 items-center justify-center rounded-full transition-colors ${last ? "bg-gold text-ink" : "bg-cream text-gold-deep group-hover:bg-gold group-hover:text-ink"}`}
                  >
                    <Icon aria-hidden="true" className="size-[1.375rem]" strokeWidth={1.75} />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`font-display text-2xl font-extrabold ${last ? "text-gold" : "text-gold-deep"}`}
                  >
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg leading-snug">{title}</h3>
                <p
                  className={`mt-2 text-sm leading-relaxed sm:text-base ${last ? "text-white/80" : "text-muted-foreground"}`}
                >
                  {text}
                </p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section
        tone="gold"
        className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16"
      >
        <div>
          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            Vote across 13 markets.
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed">
            Pick a nominee, choose how many votes and pay in under a minute. No account needed.
          </p>
          <ul className="mt-6 max-w-xl divide-y divide-ink/20 border-y border-ink/20">
            {(
              [
                [Gift, "A free vote every day", "For voters who sign up."],
                [Wallet, "Buy voting credits", "Split them between as many nominees as you like."],
                [Smartphone, "Pay from your phone", "M-Pesa, Airtel Money or card."],
              ] as const
            ).map(([Icon, title, text]) => (
              <li key={title} className="flex items-center gap-4 py-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-ink text-gold">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold leading-snug">{title}</span>
                  <span className="block text-sm">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/vote" className="btn btn-ink">
              Vote now
            </Link>
            <Link to="/trending" className="btn border-ink!">
              Trending nominees
            </Link>
          </div>
        </div>
        <VoteCalculator />
      </Section>

      <Section>
        <SectionHead title="8 countries. One community.">
          Nominees come from eight African countries, and anyone can vote in their own currency.
        </SectionHead>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {places.map((place) => (
            <li
              key={place.code}
              className="group relative overflow-hidden rounded-lg bg-ink text-white last:odd:col-span-2 sm:last:odd:col-span-1"
            >
              <img
                src={place.src}
                alt=""
                width={1600}
                height={900}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="flex items-center gap-2 p-2.5 text-sm font-semibold">
                <Flag code={place.code} /> {place.country}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <section className="bg-ink text-white lg:grid lg:grid-cols-2">
        <img
          src="/images/nairobi.webp"
          alt="The Nairobi skyline seen from Uhuru Park"
          width={1920}
          height={1280}
          loading="lazy"
          className="h-56 w-full object-cover object-[50%_58%] sm:h-80 lg:h-full"
        />
        <div className="px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
          <h2 className="text-2xl leading-tight sm:text-3xl">One night in Nairobi.</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/80">
            Founder stories, a panel, the funder hour, dinner and live music, then the awards.
          </p>
          <ul className="mt-6 grid max-w-xl gap-x-8 min-[26rem]:grid-cols-2">
            {programme.map((item) => (
              <li key={item} className="border-b border-ink-line py-2.5">
                {item}
              </li>
            ))}
          </ul>
          <Link to="/events" className="btn btn-gold mt-7">
            See the programme
          </Link>
        </div>
      </section>

      <Section>
        <SectionHead
          title="News from Tuzo"
          action={
            <Link to="/media" className="btn btn-line">
              All news
            </Link>
          }
        />
        <NewsGrid />
      </Section>

      <NominateBand />
    </>
  );
}
