import { useState } from "react";
import {
  ArrowRight,
  Hotel,
  ShoppingBag,
  BookOpen,
  Sprout,
  Palette,
  Cpu,
  Banknote,
  ShieldCheck,
  Send,
  MailCheck,
  CalendarDays,
  CalendarRange,
  Coffee,
  Globe2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Landmark,
  Layers,
  MapPin,
  Megaphone,
  MessagesSquare,
  Presentation,
  Film,
  Music,
  UtensilsCrossed,
  BadgeCheck,
  TrendingUp,
  Trophy,
  UsersRound,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import { Flag, Portrait } from "./components";
import winners from "./content/winners.json";
import { nominees } from "./nominees";
import { places } from "./places";
import {
  categoryTitle,
  countryNames,
  event,
  platform,
  programme,
  categories,
  stages,
  stats,
  values,
  type Nominee,
} from "./site";
import { useStore } from "./store";

/** A row of nominees with one in the spotlight. Pointing at another puts them there instead. */
export function NomineeSpotlight({ people }: { people: Nominee[] }) {
  const [id, setId] = useState(people[0]?.id);
  const lead = people.find((person) => person.id === id) ?? people[0];
  if (!lead) return null;
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-5">
      <article className="relative hidden overflow-hidden rounded-xl bg-ink text-white sm:flex sm:min-h-[20rem] lg:min-h-0">
        <div className="relative w-[46%] shrink-0 overflow-hidden">
          <Portrait
            key={lead.id}
            nominee={lead}
            className="absolute inset-0 aspect-auto h-full duration-500 animate-in fade-in motion-reduce:animate-none"
          />
        </div>
        <span aria-hidden="true" className="w-1.5 shrink-0 bg-gold" />
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-6 p-5 xl:p-7">
          <div>
            <p className="flex items-center gap-2 text-sm text-white/80">
              <Flag code={lead.country} className="h-4" />
              {countryNames[lead.country] ?? lead.country}
            </p>
            <h3 className="mt-3 text-2xl leading-tight">{lead.name}</h3>
            <p className="mt-1.5 text-white/75">{lead.company}</p>
            <dl className="mt-5 space-y-3 border-t border-ink-line pt-5 text-sm">
              <div>
                <dt className="text-white/65">Category</dt>
                <dd className="mt-0.5 font-semibold">{categoryTitle(lead.category)}</dd>
              </div>
              <div>
                <dt className="text-white/65">Stage</dt>
                <dd className="mt-0.5 font-semibold">{lead.stage}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col gap-2.5">
            <Link
              to="/vote"
              search={{ category: lead.category, nominee: lead.id }}
              className="btn btn-gold"
            >
              Vote for {lead.name.split(" ")[0]}
            </Link>
            <Link to="/nominees/$id" params={{ id: lead.id }} className="btn btn-line-light">
              View profile
            </Link>
          </div>
        </div>
      </article>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {people.map((person) => {
          const on = person.id === lead.id;
          return (
            <li key={person.id}>
              <Link
                to="/nominees/$id"
                params={{ id: person.id }}
                onPointerEnter={(move) => {
                  if (move.pointerType === "mouse") setId(person.id);
                }}
                onFocus={() => setId(person.id)}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-xl border bg-white transition-[border-color,box-shadow] hover:shadow-lg",
                  on ? "border-border sm:border-ink" : "border-border",
                )}
              >
                <span className="relative block overflow-hidden">
                  <Portrait
                    nominee={person}
                    className="aspect-square object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold">
                    {person.stage}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 bg-cream transition-colors group-hover:bg-gold",
                    on && "sm:bg-gold",
                  )}
                />
                <span className="flex flex-1 flex-col p-3">
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display font-bold leading-snug">{person.name}</span>
                    <Flag code={person.country} className="mt-0.5 h-4" />
                  </span>
                  <span className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground">
                    {categoryTitle(person.category)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const statIcons = [CalendarRange, Globe2, Layers, UsersRound];
const valueIcons = [Trophy, Handshake, TrendingUp, HeartHandshake];

/** Tuzo in four numbers, with the four things it gives nominees underneath. */
export function Impact({ wide = false }: { wide?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white text-ink shadow-[0_16px_48px_oklch(0.235_0.045_265/10%)]">
      <dl
        className={cn("grid grid-cols-2 gap-px", wide ? "bg-ink/20 lg:grid-cols-4" : "bg-ink-line")}
      >
        {stats.map((stat, index) => {
          const Icon = statIcons[index] ?? Trophy;
          return (
            <div
              key={stat.label}
              className={cn(
                "relative flex flex-col-reverse overflow-hidden p-4 sm:p-6",
                wide ? "bg-gold lg:p-8" : "bg-ink text-white",
              )}
            >
              <dt className={cn("mt-1 text-sm", wide ? "" : "text-white/75")}>{stat.label}</dt>
              <dd
                className={cn(
                  "font-display text-3xl font-extrabold leading-none tabular-nums sm:text-4xl",
                  wide ? "lg:text-5xl" : "text-gold",
                )}
              >
                {stat.value}
              </dd>
              <Icon
                aria-hidden="true"
                strokeWidth={1.5}
                className={cn(
                  "absolute right-4 top-4 size-6 sm:right-5 sm:top-5 sm:size-7",
                  wide ? "text-ink" : "text-white/45",
                )}
              />
            </div>
          );
        })}
      </dl>
      <dl className={cn("grid grid-cols-2 gap-px bg-border", wide && "lg:grid-cols-4")}>
        {values.map(([title, text], index) => {
          const Icon = valueIcons[index] ?? Trophy;
          return (
            <div key={title} className={cn("bg-white p-4 sm:p-6", wide && "lg:p-8")}>
              <dt className="font-display text-lg font-bold">
                <span className="mb-3 flex size-10 items-center justify-center rounded-md bg-cream text-gold-deep">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                {title}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

const platformIcons = [
  BadgeCheck,
  Megaphone,
  GraduationCap,
  Handshake,
  Landmark,
  Presentation,
  MessagesSquare,
  UsersRound,
];

/** What nominees and winners get beyond the trophy. */
export function PlatformFeatures() {
  return (
    <div className="grid overflow-hidden rounded-xl border border-border lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="relative flex flex-col overflow-hidden bg-ink p-6 text-white sm:p-8">
        <h2 className="relative max-w-md text-2xl leading-tight sm:max-w-[60%] sm:text-3xl lg:max-w-none">
          More than a trophy.
        </h2>
        <p className="relative mt-4 leading-relaxed text-white/80 sm:max-w-[60%] lg:max-w-none">
          Every nominee gets a page, posters and the judges' notes. Every winner gets a year of help
          to grow.
        </p>
        <Link
          to="/recognition"
          className="btn btn-gold relative mt-6 self-start sm:mb-2 lg:mb-64 xl:mb-60"
        >
          What winners receive <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 hidden h-56 w-60 sm:block lg:inset-x-0 lg:w-auto"
        >
          <span className="slant absolute inset-x-6 bottom-0 top-14 bg-ink-line" />
          <img
            src="/images/trophy.webp"
            alt=""
            width={401}
            height={659}
            loading="lazy"
            className="relative mx-auto h-56 w-auto"
          />
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-px bg-border">
        {platform.map(([title, text], index) => {
          const Icon = platformIcons[index] ?? Trophy;
          return (
            <div
              key={title}
              className="group flex flex-col gap-3 bg-white p-4 transition-colors hover:bg-cream sm:flex-row sm:gap-5 sm:p-6"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-cream text-gold-deep transition-colors group-hover:bg-gold group-hover:text-ink">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <dt className="font-display text-lg font-bold leading-snug">{title}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export const programmeIcons = [
  Coffee,
  Presentation,
  MessagesSquare,
  Landmark,
  UtensilsCrossed,
  Music,
  Film,
  Trophy,
];

/** The Nairobi event: a photo carrying the date, and the evening's programme beside it. */
export function EventFeature() {
  const facts = [
    [CalendarDays, event.date],
    [MapPin, `${event.venue}, Nairobi`],
    [UsersRound, "400 guests"],
  ] as const;
  return (
    <div className="grid overflow-hidden rounded-xl bg-white shadow-[0_16px_48px_oklch(0.235_0.045_265/12%)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col bg-ink text-white">
        <div className="relative flex-1">
          <img
            src="/images/nairobi.webp"
            alt="The Nairobi skyline seen from Uhuru Park"
            width={1920}
            height={1280}
            loading="lazy"
            className="h-56 w-full object-cover object-[50%_58%] sm:h-72 lg:absolute lg:inset-0 lg:h-full"
          />
          <p className="absolute left-5 top-0 flex w-20 flex-col items-center rounded-b-lg bg-gold pb-3 pt-4 leading-none text-ink sm:left-8">
            <span className="font-display text-4xl font-extrabold">12</span>
            <span className="mt-1.5 text-sm font-semibold">Dec 2026</span>
          </p>
        </div>
        <ul className="divide-y divide-ink-line px-5 py-3 sm:px-8 sm:py-4">
          {facts.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-3.5 py-3 font-semibold">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" /> {text}
            </li>
          ))}
        </ul>
      </div>
      <div className="p-5 sm:p-8 lg:p-10">
        <h2 className="text-2xl leading-tight sm:text-3xl">{event.name}</h2>
        <p className="mt-1.5 font-semibold text-gold-deep">{event.theme}</p>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Awards Night brings nominees, judges, sponsors, funders and guests together for one
          evening in Nairobi: founder stories, a panel, dinner and live music, then the awards.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-2.5">
          {programme.map((item, index) => {
            const Icon = programmeIcons[index] ?? MessagesSquare;
            return (
              <li
                key={item}
                className="flex flex-col items-start gap-2 rounded-lg bg-cream p-3 text-sm font-semibold leading-snug sm:flex-row sm:items-center sm:gap-3 sm:p-3.5"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-gold-deep" />
                {item}
              </li>
            );
          })}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/tickets" className="btn btn-gold">
            Get tickets <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link to="/events" className="btn btn-line">
            Event details
          </Link>
        </div>
      </div>
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

/** A roll of honour: choose a year, see some of the founders it recognised. */
export function PastWinners() {
  const [year, setYear] = useState(winners[0]?.year);
  const groups = winners.find((item) => item.year === year)?.groups ?? [];
  const total = groups.reduce((sum, group) => sum + group.people.length, 0);
  const people = groups
    .flatMap((group) =>
      group.people
        .slice(0, groups.length > 1 ? 3 : 6)
        .map((person) => ({ ...person, group: groups.length > 1 ? group.label : "" })),
    )
    .slice(0, 6);
  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-ink text-white">
      <div
        role="group"
        aria-label="Award year"
        className="flex overflow-x-auto border-b border-ink-line [scrollbar-width:thin]"
      >
        {winners.map((item) => {
          const on = item.year === year;
          return (
            <button
              key={item.year}
              type="button"
              aria-pressed={on}
              onClick={() => setYear(item.year)}
              className={cn(
                "min-w-20 flex-1 cursor-pointer border-r border-ink-line px-4 py-4 font-display text-lg font-bold tabular-nums transition-colors last:border-r-0 sm:py-5",
                on ? "bg-gold text-ink" : "text-white/75 hover:bg-ink-soft hover:text-white",
              )}
            >
              {item.year}
            </button>
          );
        })}
      </div>
      <ul
        key={year}
        className="grid grid-cols-2 gap-px bg-ink-line duration-300 animate-in fade-in motion-reduce:animate-none lg:grid-cols-3"
      >
        {people.map((person) => (
          <li
            key={person.name}
            className="flex flex-col gap-3 bg-ink p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-7"
          >
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-gold font-display font-bold text-gold sm:size-14"
            >
              {initials(person.name)}
            </span>
            <span className="min-w-0">
              <span className="block font-display text-base font-bold leading-snug sm:text-lg">
                {person.name}
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-white/75">
                {person.company}
              </span>
              {person.group ? (
                <span className="mt-1.5 block text-sm text-gold">{person.group}</span>
              ) : null}
            </span>
          </li>
        ))}
        {people.length % 3 ? (
          <li aria-hidden="true" className="hidden bg-ink lg:col-span-2 lg:block" />
        ) : null}
      </ul>
      <Link
        to="/previous-winners"
        className="flex items-center justify-between gap-4 border-t border-ink-line px-4 py-4 font-semibold transition-colors hover:bg-gold hover:text-ink sm:px-7"
      >
        {total > people.length ? `See all ${total} winners from ${year}` : "See every year"}
        <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
      </Link>
    </div>
  );
}

/** The eight markets: choose a flag to see the place and how many nominees come from there. */
export function Markets() {
  const [code, setCode] = useState(places[0]?.code);
  const place = places.find((item) => item.code === code);
  const count = nominees.filter((nominee) => nominee.country === code).length;
  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
      <div className="relative min-h-72 overflow-hidden rounded-xl bg-ink text-white sm:min-h-80">
        {place ? (
          <div
            key={place.code}
            className="absolute inset-0 flex flex-col duration-500 animate-in fade-in motion-reduce:animate-none"
          >
            <img
              src={place.src}
              alt={place.place}
              width={1600}
              height={900}
              className="min-h-0 w-full flex-1 object-cover"
            />
            <div className="flex items-center justify-between gap-4 border-t-4 border-gold p-4 sm:px-6 sm:py-5">
              <div className="flex min-w-0 items-center gap-4">
                <Flag code={place.code} className="h-9 rounded-sm" />
                <div className="min-w-0">
                  <h3 className="text-lg leading-tight sm:text-xl">{place.country}</h3>
                  <p className="text-sm text-white/75">{place.place}</p>
                </div>
              </div>
              {count ? (
                <p className="shrink-0 text-right leading-tight">
                  <span className="block font-display text-2xl font-extrabold text-gold">
                    {count}
                  </span>
                  <span className="text-sm text-white/75">
                    {count === 1 ? "nominee" : "nominees"}
                  </span>
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {places.map((item) => {
          const on = item.code === code;
          return (
            <li key={item.code}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setCode(item.code)}
                className={cn(
                  "flex h-full min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left font-semibold leading-snug transition-colors",
                  on ? "border-ink bg-ink text-white" : "border-border bg-white hover:border-ink",
                )}
              >
                <Flag code={item.code} className="h-5 rounded-sm" /> {item.country}
              </button>
            </li>
          );
        })}
        <li className="col-span-1 sm:col-span-2">
          <Link
            to="/nominees"
            className="flex h-full min-h-12 items-center justify-between gap-3 rounded-lg bg-gold px-3.5 py-2.5 font-semibold leading-snug"
          >
            Meet the nominees <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </li>
      </ul>
    </div>
  );
}

const promises = [
  [Trophy, "Recognition", "creates opportunity"],
  [Megaphone, "Visibility", "creates access"],
  [HeartHandshake, "Support", "helps it grow"],
] as const;

/** What Tuzo is for, set over the city that hosts Awards Night. */
export function Vision() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <img
        src="/images/nairobi.webp"
        alt=""
        width={1920}
        height={1280}
        loading="lazy"
        className="absolute inset-0 size-full object-cover object-[50%_58%]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/90" />
      <div className="reveal shell relative grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
        <div>
          <span aria-hidden="true" className="slant mb-6 block h-3 w-14 bg-gold" />
          <h2 className="text-2xl leading-tight sm:text-3xl">
            Great work <span className="text-gold">deserves</span> to be seen.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/80">
            Young entrepreneurs across Africa are building businesses their communities rely on.
            Tuzo puts their names in front of the customers, partners and funders who can help them
            grow.
          </p>
        </div>
        <ul className="divide-y divide-white/20 border-y border-white/20">
          {promises.map(([Icon, title, text]) => (
            <li key={title} className="flex items-center gap-5 py-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                <Icon aria-hidden="true" className="size-[1.375rem]" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block font-display text-xl font-bold leading-snug">{title}</span>
                <span className="block text-white/75">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const industries = [
  [Cpu, "Technology"],
  [Banknote, "Finance"],
  [Palette, "Creative economy"],
  [Sprout, "Agriculture"],
  [HeartPulse, "Health"],
  [BookOpen, "Education"],
  [ShoppingBag, "Commerce"],
  [Hotel, "Hospitality"],
  [HeartHandshake, "Community"],
] as const;

/** Two tall and two short photos, offset so the gold badge sits where they meet. */
const mosaic = [
  ["ke", "row-span-3"],
  ["za", "row-span-2"],
  ["ng", "row-span-2"],
  ["rw", "row-span-3"],
] as const;

/** Who Tuzo is: the story so far beside four of its cities. */
export function Story() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
      <div>
        <h2 className="text-2xl leading-tight sm:text-3xl">
          Celebrating the young people building Africa.
        </h2>
        <p className="mt-5 border-l-4 border-gold pl-5 text-lg leading-relaxed">
          "Tuzo" is Swahili for "award". Since 2024 the Tuzo Awards have celebrated young
          entrepreneurs and changemakers, most of them under 35, who are building businesses and
          projects that make life better where they live.
        </p>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          Anyone can nominate, anyone can vote, and a panel of judges reads every shortlisted entry.
          2026 is the third edition.
        </p>
        <h3 className="mt-7 text-base">Running in 8 African countries, across 12 categories</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {industries.map(([Icon, name]) => (
            <li
              key={name}
              className="flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-sm font-medium"
            >
              <Icon aria-hidden="true" className="size-4 text-gold-deep" /> {name}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <div className="grid grid-flow-col grid-cols-2 gap-3 sm:gap-4 [grid-template-rows:repeat(5,4.25rem)] sm:[grid-template-rows:repeat(5,5.5rem)]">
          {mosaic.map(([code, span]) => {
            const place = places.find((item) => item.code === code);
            return place ? (
              <figure
                key={code}
                className={cn("group relative overflow-hidden rounded-xl bg-ink", span)}
              >
                <img
                  src={place.src}
                  alt=""
                  width={1600}
                  height={900}
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
                <figcaption className="absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-md bg-white px-2.5 py-1 text-sm font-semibold sm:bottom-3 sm:left-3">
                  <Flag code={code} className="h-3.5" /> {place.place}
                </figcaption>
              </figure>
            ) : null;
          })}
        </div>
        <p className="absolute left-1/2 top-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-gold text-center leading-none ring-8 ring-white sm:size-28">
          <span className="font-display text-4xl font-extrabold">3rd</span>
          <span className="mt-1 text-sm font-semibold">edition</span>
        </p>
      </div>
    </div>
  );
}

/** The top award: what it is, how many are in it, and four of the faces. */
export function FlagshipAward() {
  const award = categories[0];
  if (!award) return null;
  const inside = nominees.filter((nominee) => nominee.category === award.slug);
  return (
    <div className="grid overflow-hidden rounded-xl bg-ink text-white shadow-[0_20px_50px_oklch(0.235_0.045_265/22%)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="relative flex flex-col overflow-hidden p-6 sm:p-10">
        <div aria-hidden="true" className="absolute bottom-0 right-0 hidden w-52 sm:block xl:w-60">
          <span className="slant absolute inset-x-0 bottom-0 top-16 bg-ink-line" />
          <img
            src="/images/trophy.webp"
            alt=""
            width={401}
            height={659}
            className="relative mx-auto h-72 w-auto xl:h-80"
          />
        </div>
        <div className="relative sm:max-w-[60%]">
          <h2 className="text-2xl leading-tight sm:text-3xl">{award.title}</h2>
          <p className="mt-3 leading-relaxed text-white/80">{award.description}</p>
          <dl className="mt-6 flex divide-x divide-ink-line border-y border-ink-line py-4">
            {[
              ["Nominees", inside.length] as const,
              ...stages.map(
                ({ name }) => [name, inside.filter((item) => item.stage === name).length] as const,
              ),
            ].map(([label, count]) => (
              <div key={label} className="flex flex-1 flex-col-reverse px-3 first:pl-0 sm:px-4">
                <dt className="text-sm text-white/75">{label}</dt>
                <dd className="font-display text-2xl font-extrabold leading-tight text-gold">
                  {count}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mt-7 flex flex-wrap gap-3 sm:max-w-[60%] lg:flex-col lg:items-start xl:flex-row">
          <Link to="/vote" search={{ category: award.slug }} className="btn btn-gold">
            Vote in this category
          </Link>
          <Link
            to="/categories/$slug"
            params={{ slug: award.slug }}
            className="btn btn-line-light bg-ink"
          >
            See all {inside.length} nominees
          </Link>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-0.5 sm:grid-cols-4 lg:grid-cols-2">
        {inside.slice(0, 4).map((nominee) => (
          <li key={nominee.id}>
            <Link
              to="/nominees/$id"
              params={{ id: nominee.id }}
              className="group flex h-full flex-col overflow-hidden"
            >
              <span className="block flex-1 overflow-hidden">
                <Portrait
                  nominee={nominee}
                  className="aspect-square h-full object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none lg:aspect-[6/5]"
                />
              </span>
              <span className="relative flex items-center justify-between gap-3 bg-ink-soft px-3.5 py-3 transition-colors group-hover:bg-gold group-hover:text-ink">
                <span className="min-w-0">
                  <span className="block truncate font-semibold leading-snug">{nominee.name}</span>
                  <span className="block truncate text-sm opacity-75">{nominee.company}</span>
                </span>
                <Flag code={nominee.country} className="h-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const afterSteps = [
  [Send, "You get a reference", "Use it to track the nomination on this page."],
  [
    MailCheck,
    "We reach out",
    "The founder gets a private link to claim the nomination and add their story.",
  ],
  [
    ShieldCheck,
    "We check it",
    "That the business is real, still trading and in the right category.",
  ],
  [
    Trophy,
    "Nominees are announced",
    "Qualified founders become official nominees, with their own portal and posters.",
  ],
] as const;

/** The four things that follow a nomination, along one gold line. */
export function AfterNomination() {
  return (
    <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-14">
      <div>
        <h2 className="text-2xl leading-tight sm:text-3xl">What happens after you submit</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Every nomination follows the same path, whoever sends it.
        </p>
        <Link to="/award-process" className="btn btn-line mt-6">
          See the full process
        </Link>
      </div>
      <ol className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
        {afterSteps.map(([Icon, title, text], index) => {
          const last = index === afterSteps.length - 1;
          return (
            <li key={title} className="relative">
              {last ? null : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-4 left-14 top-7 h-0.5 bg-gold sm:-right-6",
                    index % 2 && "hidden lg:block",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative flex size-14 items-center justify-center rounded-full",
                  last ? "bg-ink text-gold" : "bg-gold text-ink",
                )}
              >
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-lg leading-snug">
                {index + 1}. {title}
              </h3>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">{text}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const access = [
  [GraduationCap, "A year of mentoring"],
  [Landmark, "The funder hour"],
  [Handshake, "Buyer meetings"],
  [Presentation, "Online workshops"],
  [MessagesSquare, "The judges' notes"],
  [UsersRound, "The Tuzo circle"],
] as const;

/** The invitation: this year's theme on one side, what selection opens up on the other. */
export function Journey() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
      <div>
        <h2 className="text-2xl leading-tight sm:text-3xl">Built Here.</h2>
        <p className="mt-4 leading-relaxed text-white/80">
          This year's theme celebrates businesses made at home: designed, run and staffed by people
          from the communities they serve, in Kenya, Uganda, Tanzania, Rwanda, Ethiopia, Nigeria,
          Ghana and South Africa.
        </p>
        <p className="mt-4 leading-relaxed text-white/80">
          The judges look for three things in every entry.
        </p>
        <ul className="mt-7 grid gap-2.5 sm:grid-cols-3">
          {["Local roots", "Real customers", "Room to grow"].map((word) => (
            <li
              key={word}
              className="rounded-lg border border-ink-line border-l-4 border-l-gold px-4 py-3 font-display font-bold"
            >
              {word}
            </li>
          ))}
        </ul>
      </div>
      <div className="overflow-hidden rounded-xl bg-white text-ink">
        <div className="relative flex items-center gap-4 overflow-hidden bg-gold px-5 py-5 sm:px-7">
          <Trophy aria-hidden="true" className="size-7 shrink-0" strokeWidth={1.75} />
          <h3 className="text-lg leading-snug">Selected nominees and winners gain access to</h3>
        </div>
        <ul className="grid grid-cols-2 gap-px bg-border">
          {access.map(([Icon, title]) => (
            <li
              key={title}
              className="flex flex-col gap-3 bg-white p-5 font-semibold leading-snug sm:p-6"
            >
              <Icon aria-hidden="true" className="size-6 text-gold-deep" strokeWidth={1.75} />
              {title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The call for next year's nominations. Hidden when an admin closes nominations. */
export function CallForNominations() {
  const { settings } = useStore();
  if (!settings.nominations) return null;
  return (
    <section aria-labelledby="call-2027" className="bg-white pt-10 sm:pt-14">
      <div className="reveal shell">
        <div className="relative overflow-hidden rounded-xl bg-ink text-white shadow-[0_20px_50px_oklch(0.235_0.045_265/22%)]">
          <span
            aria-hidden="true"
            className="page-slant absolute inset-y-0 right-0 hidden w-[42%] bg-gold md:block"
          />
          <div className="relative grid items-center md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="p-6 sm:p-10 lg:p-12">
              <p className="inline-flex items-center gap-2.5 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink">
                <span aria-hidden="true" className="relative flex size-2.5">
                  <span className="absolute inset-0 rounded-full bg-ink motion-safe:animate-ping" />
                  <span className="relative size-2.5 rounded-full bg-ink" />
                </span>
                Now open
              </p>
              <h2
                id="call-2027"
                className="mt-5 max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl"
              >
                Nominations for <span className="text-gold">Tuzo Awards 2027</span> in Kigali are
                open.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-white/80">
                Know a young entrepreneur or changemaker doing great work? Put them forward, or
                nominate yourself, in any of 12 categories. It takes about three minutes.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/nominate" className="btn btn-gold">
                  Nominate a founder <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link to="/categories" className="btn btn-line-light">
                  View categories
                </Link>
              </div>
            </div>
            <div className="flex items-center justify-center bg-gold py-8 text-ink md:bg-transparent md:py-10 md:pl-16 lg:pl-20">
              <div className="relative size-52 sm:size-56 lg:size-64">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 200"
                  className="absolute inset-0 size-full motion-safe:animate-[spin_40s_linear_infinite]"
                >
                  <circle cx="100" cy="100" r="99" fill="var(--ink)" />
                  <circle cx="100" cy="100" r="70" fill="none" stroke="var(--gold)" />
                  <path
                    id="seal-ring"
                    d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1-160 0"
                    fill="none"
                  />
                  <text
                    fill="var(--gold)"
                    style={{ font: "700 14px var(--font-display, sans-serif)" }}
                  >
                    <textPath href="#seal-ring" textLength="495">
                      TUZO AWARDS • KIGALI 2027 • NOMINATIONS OPEN •
                    </textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <img
                    src="/images/trophy.webp"
                    alt=""
                    width={401}
                    height={659}
                    className="h-[38%] w-auto"
                  />
                  <span className="mt-1 font-display text-2xl font-extrabold leading-none lg:text-3xl">
                    2027
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
