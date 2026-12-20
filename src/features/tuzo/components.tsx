import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import { demoNow } from "./demo";
import { places } from "./places";
import { categoryTitle, countryNames, event, voteRates, type Nominee } from "./site";

export function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <img
      src={`/flags/${code}.svg`}
      alt=""
      width={24}
      height={18}
      loading="lazy"
      className={cn("h-[0.9em] w-auto shrink-0 rounded-[2px] ring-1 ring-black/10", className)}
    />
  );
}

export function SectionHead({
  title,
  children,
  action,
  dark = false,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-2xl leading-tight sm:text-3xl">{title}</h2>
        {children ? (
          <p
            className={cn(
              "mt-4 text-base leading-relaxed",
              dark ? "text-white/75" : "text-muted-foreground",
            )}
          >
            {children}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Tuzo's horizon dome, used as the mark that opens each page. */
export function Slash({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("slant block h-4 w-16 bg-gold", className)} />;
}

const bands = {
  white: "bg-white",
  cream: "bg-cream",
  gold: "bg-gold",
  ink: "bg-ink text-white",
};

/** A full-width band in one brand colour, opened by the rounded separator. */
export function Section({
  tone = "white",
  id,
  children,
  className,
}: {
  tone?: keyof typeof bands;
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("relative scroll-mt-20", bands[tone])}>
      <Separator dark={tone === "gold"} />
      <div className={cn("reveal shell py-12 sm:py-16 lg:py-20", className)}>{children}</div>
    </section>
  );
}

/** A hairline rule with a rounded tab, set where one section meets the next. */
export function Separator({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden="true" className="shell absolute inset-x-0 top-0">
      <div className={cn("h-px", dark ? "bg-ink/25" : "bg-gold")} />
      <div className={cn("sep-tab h-2 w-28", dark ? "bg-ink" : "bg-gold")} />
    </div>
  );
}

/** The top of a page: the title on ink, and a photo of one of Tuzo's cities behind a curved edge. */
export function PageHero({
  title,
  children,
  aside,
  photo,
}: {
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
  /** Country code of the photo. Left out, each title settles on its own. */
  photo?: string;
}) {
  const place = places.find((item) => item.code === photo) ?? places[title.length % places.length];
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="absolute inset-0 lg:left-[52%]">
        <span className="page-slant absolute inset-y-0 -left-3 right-0 hidden bg-gold lg:block" />
        <div className="page-slant-photo absolute inset-0 overflow-hidden bg-ink">
          <img
            src={place?.src}
            alt=""
            width={1600}
            height={900}
            className="hero-slide absolute inset-0 size-full object-cover"
          />
          <span className="absolute inset-0 bg-ink/85 lg:bg-ink/15" />
        </div>
      </div>
      <div className="shell relative">
        <div className="flex flex-col justify-center py-12 sm:py-16 lg:min-h-[23rem] lg:w-[50%] lg:pr-6">
          <Slash className="mb-6 h-3 w-14" />
          <h1 className="rise max-w-2xl text-[clamp(2rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
            {title}
          </h1>
          {children ? (
            <div className="rise mt-4 max-w-xl text-base leading-relaxed text-white/85 [animation-delay:120ms]">
              {children}
            </div>
          ) : null}
          {aside ? <div className="rise mt-7 [animation-delay:240ms]">{aside}</div> : null}
        </div>
        {place ? (
          <p className="absolute bottom-6 right-8 hidden items-center gap-2.5 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-ink lg:flex">
            <Flag code={place.code} className="h-4" /> {place.place}
          </p>
        ) : null}
      </div>
      <div aria-hidden="true" className="relative h-1.5 bg-gold" />
    </section>
  );
}

/** Short label-and-value facts in one divided card, each with an optional icon. */
export function Facts({ items }: { items: [string, ReactNode, LucideIcon?][] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border text-ink shadow-[0_12px_36px_oklch(0.235_0.045_265/8%)] md:grid-cols-4">
      {items.map(([label, value, Icon]) => (
        <div
          key={label}
          className="flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-6"
        >
          {Icon ? (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gold">
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </span>
          ) : null}
          <div className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-display text-base font-bold leading-snug sm:text-lg">
              {value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

export function Portrait({
  nominee,
  className,
}: {
  nominee: Pick<Nominee, "name" | "photo">;
  className?: string;
}) {
  const initials = nominee.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return nominee.photo ? (
    <img
      src={`/nominees/${nominee.photo}.webp`}
      alt={nominee.name}
      width={400}
      height={480}
      loading="lazy"
      className={cn("aspect-[5/6] w-full bg-cream object-cover", className)}
    />
  ) : (
    <div
      aria-hidden="true"
      className={cn(
        "flex aspect-[5/6] w-full items-center justify-center bg-cream font-display text-2xl font-bold text-gold-deep",
        className,
      )}
    >
      {initials}
    </div>
  );
}

export function NomineeCard({
  nominee,
  showCategory = false,
}: {
  nominee: Nominee;
  showCategory?: boolean;
}) {
  return (
    <Link
      to="/nominees/$id"
      params={{ id: nominee.id }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-white transition-[border-color,box-shadow] hover:border-ink hover:shadow-md"
    >
      <div className="overflow-hidden bg-cream">
        <Portrait
          nominee={nominee}
          className="aspect-square transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-1 flex-col p-3 text-ink">
        <h3 className="text-sm leading-snug tracking-normal">{nominee.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{nominee.company}</p>
        {showCategory ? (
          <p className="mt-1 line-clamp-1 text-xs">{categoryTitle(nominee.category)}</p>
        ) : null}
        <p className="mt-auto flex items-center gap-1.5 pt-2 text-xs">
          <Flag code={nominee.country} />
          <span className="truncate">
            {countryNames[nominee.country] ?? nominee.country}, {nominee.stage}
          </span>
        </p>
      </div>
    </Link>
  );
}

export function NominateBand() {
  return (
    <section className="relative overflow-hidden bg-gold">
      <span
        aria-hidden="true"
        className="hero-slant absolute inset-y-0 right-0 hidden w-[46%] bg-ink md:block"
      />
      <div className="reveal shell relative grid items-center gap-8 md:grid-cols-[1.25fr_1fr]">
        <div className="py-12 sm:py-16">
          <Slash className="mb-5 h-3 w-12 bg-ink!" />
          <h2 className="max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">
            Who should be on this stage next?
          </h2>
          <p className="mt-3 max-w-lg leading-relaxed">
            Put forward a young entrepreneur or changemaker, or yourself. Nominations for Tuzo
            Awards 2027 in Kigali are open.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/nominate" className="btn btn-ink">
              Nominate a founder <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link to="/award-process" className="btn border-ink! hover:bg-ink hover:text-white">
              How winners are chosen
            </Link>
          </div>
        </div>
        <img
          src="/images/trophy.webp"
          alt="The Tuzo Awards trophy: a polished gold star carried on swept gold wings, on a round glossy black base"
          width={401}
          height={659}
          loading="lazy"
          className="mx-auto hidden h-80 w-auto self-end pt-8 md:block lg:translate-x-10"
        />
      </div>
    </section>
  );
}

/** The price of a vote in each market, from the 2026 rate card in `site.ts`. */
export function RateCard() {
  return (
    <table className="w-full text-left tabular-nums">
      <thead>
        <tr className="border-b-2 border-gold">
          <th scope="col" className="py-2.5 pr-3 font-semibold">
            Country
          </th>
          <th scope="col" className="py-2.5 pr-3 font-semibold">
            Free a day
          </th>
          <th scope="col" className="py-2.5 text-right font-semibold">
            Per vote
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-current/15">
        {voteRates.map((rate) => (
          <tr key={rate.label}>
            <td className="py-2.5 pr-3">
              <span className="flex items-center gap-2.5">
                {rate.flag ? <Flag code={rate.flag} /> : null}
                {rate.label}
              </span>
            </td>
            <td className="py-2.5 pr-3">1</td>
            <td className="py-2.5 text-right font-semibold">
              {rate.currency}{" "}
              {rate.price.toLocaleString("en", { minimumFractionDigits: rate.price % 1 ? 2 : 0 })}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export type EventPhase = "before" | "live" | "after";

const phaseAt = (now: number): EventPhase =>
  now < event.start ? "before" : now < event.end ? "live" : "after";

export function useEventPhase() {
  const [phase, setPhase] = useState<EventPhase>(() => phaseAt(demoNow()));
  useEffect(() => {
    const timer = window.setInterval(() => setPhase(phaseAt(demoNow())), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return phase;
}

/** Digits stay blank until mounted so the server and browser clocks never disagree. */
export function Countdown({ onDark = false }: { onDark?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(demoNow());
    const timer = window.setInterval(() => setNow(demoNow()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = now === null ? null : Math.max(0, Math.floor((event.start - now) / 1000));
  const parts: [string, number | null][] = [
    ["Days", left === null ? null : Math.floor(left / 86400)],
    ["Hours", left === null ? null : Math.floor((left % 86400) / 3600)],
    ["Mins", left === null ? null : Math.floor((left % 3600) / 60)],
    ["Secs", left === null ? null : left % 60],
  ];
  return (
    <div
      role="timer"
      aria-label="Countdown to Tuzo Awards Night 2026"
      className={cn(
        "grid w-full grid-cols-4 divide-x sm:w-72",
        onDark ? "divide-white/20" : "divide-border",
      )}
    >
      {parts.map(([label, value]) => (
        <div key={label} className="px-2 text-center">
          <div className="font-display text-2xl font-extrabold leading-tight tabular-nums sm:text-3xl">
            {value === null ? "--" : String(value).padStart(2, "0")}
          </div>
          <div className={cn("text-xs", onDark ? "text-white/70" : "text-muted-foreground")}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function EventStatus({ onDark = false }: { onDark?: boolean }) {
  const phase = useEventPhase();
  if (phase === "before") return <Countdown onDark={onDark} />;
  return (
    <p
      className={cn(
        "max-w-md px-5 py-4 font-semibold",
        onDark ? "bg-gold text-ink" : "bg-ink text-white",
      )}
    >
      {phase === "live"
        ? "Happening now at Kilele Hall, Nairobi."
        : "Tuzo Awards Night 2026 has taken place. Thank you to everyone who joined us."}
    </p>
  );
}

export function TicketButton({ className }: { className?: string }) {
  const phase = useEventPhase();
  if (phase === "after") return null;
  return (
    <Link to="/tickets" className={cn("btn btn-gold", className)}>
      Get tickets <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

export type Block = {
  type: string;
  text?: string;
  items?: string[];
  rows?: string[][];
  start?: number;
  href?: string;
};

export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="max-w-[46rem] text-base leading-[1.7] text-ink/85">
      {blocks.map((block, index) => {
        if (block.type === "h1" || block.type === "h2")
          return (
            <h2 key={index} className="mt-12 text-xl leading-tight text-ink first:mt-0 sm:text-2xl">
              {block.text}
            </h2>
          );
        if (block.type === "h3" || block.type === "h4")
          return (
            <h3 key={index} className="mt-8 text-lg leading-snug text-ink first:mt-0">
              {block.text}
            </h3>
          );
        if (block.items) {
          const List = block.type === "ol" ? "ol" : "ul";
          return (
            <List
              key={index}
              start={block.start}
              className={cn(
                "mt-4 space-y-3 pl-6 marker:text-gold-deep",
                block.type === "ol" ? "list-decimal" : "list-disc",
              )}
            >
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </List>
          );
        }
        if (block.rows) {
          const [head, ...rows] = block.rows;
          return (
            <div key={index} className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-base tabular-nums">
                <thead>
                  <tr className="border-b-2 border-ink">
                    {head?.map((cell) => (
                      <th key={cell} className="py-2 pr-4 font-semibold">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-border">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="py-2 pr-4">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={index} className="mt-4 first:mt-0">
            {block.href ? (
              <a
                href={block.href}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline underline-offset-4"
              >
                {block.text}
              </a>
            ) : (
              block.text
            )}
          </p>
        );
      })}
    </div>
  );
}
