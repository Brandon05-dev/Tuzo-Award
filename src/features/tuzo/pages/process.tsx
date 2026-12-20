import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Globe,
  Info,
  ListChecks,
  TrendingUp,
  Check,
  Gavel,
  Megaphone,
  PenLine,
  ShieldCheck,
  Sparkles,
  Trophy,
  Vote,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Facts, NominateBand, PageHero, Section } from "../components";
import { processSteps } from "../site";

const icons = [PenLine, ShieldCheck, Megaphone, Vote, Gavel, BadgeCheck, Sparkles, Trophy];
/** The last phase, Awards Night, is set apart. */
const FEATURED = 7;

/** Which phase is nearest the top of the screen. */
function useCurrentPhase() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setCurrent(Number(entry.target.id.replace("phase-", "")) - 1);
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    document.querySelectorAll('[id^="phase-"]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return current;
}

/** One phase: its number and icon on a solid side panel, the detail beside it. */
function Phase({ step, index }: { step: (typeof processSteps)[number]; index: number }) {
  const Icon = icons[index] ?? Trophy;
  const capital = index === FEATURED;
  const dated = step.points?.every((point) => point.includes(": "));
  return (
    <li id={`phase-${index + 1}`} className="group/phase scroll-mt-28">
      {index ? (
        <span aria-hidden="true" className="ml-10 block h-6 w-0.5 bg-gold sm:ml-[3.5rem] sm:h-8" />
      ) : null}
      <article
        className={`grid overflow-hidden rounded-xl shadow-[0_12px_36px_oklch(0.235_0.045_265/9%)] sm:grid-cols-[7rem_minmax(0,1fr)] ${capital ? "bg-ink text-white" : "bg-white"}`}
      >
        <div
          className={`flex items-center justify-between gap-4 px-5 py-4 sm:flex-col sm:justify-start sm:gap-5 sm:px-4 sm:py-8 ${capital ? "bg-gold text-ink" : "bg-ink text-white"}`}
        >
          <span
            className={`flex size-12 items-center justify-center rounded-full sm:size-14 ${capital ? "bg-ink text-gold" : "bg-gold text-ink"}`}
          >
            <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
          </span>
          <p className="text-right leading-none sm:text-center">
            <span className="block text-sm opacity-80">Phase</span>
            <span className="mt-1 block font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
              {index + 1}
            </span>
          </p>
        </div>
        <div className="min-w-0 p-5 sm:p-8">
          <h2 className="text-xl leading-snug sm:text-2xl">{step.title}</h2>
          {capital ? <p className="mt-1 font-semibold text-gold">The big night</p> : null}
          <p
            className={`mt-3 max-w-3xl leading-relaxed ${capital ? "text-white/80" : "text-muted-foreground"}`}
          >
            {step.text}
          </p>
          {step.points && dated ? (
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {step.points.map((point) => {
                const [name, dates] = point.split(": ");
                return (
                  <li key={point} className="flex items-center gap-4 rounded-lg bg-gold p-4 sm:p-5">
                    <CalendarDays aria-hidden="true" className="size-6 shrink-0" />
                    <span>
                      <span className="block font-display font-bold">{name}</span>
                      <span className="block text-sm">{dates}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : step.points ? (
            <ul className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {step.points.map((point) => (
                <li
                  key={point}
                  className={`flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium leading-snug ${capital ? "bg-ink-soft" : "bg-cream"}`}
                >
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className={`mt-0.5 size-4 shrink-0 ${capital ? "text-gold" : "text-gold-deep"}`}
                  />
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
          {step.note ? (
            <p className="mt-5 flex gap-3 border-t border-border pt-5 leading-relaxed">
              <Info aria-hidden="true" className="mt-1 size-5 shrink-0 text-gold-deep" />
              {step.note}
            </p>
          ) : null}
        </div>
      </article>
    </li>
  );
}

export function ProcessPage() {
  const current = useCurrentPhase();
  return (
    <>
      <PageHero
        title="How winners are chosen."
        aside={
          <div className="flex flex-wrap gap-3">
            <Link to="/nominate" className="btn btn-gold">
              Nominate for 2027
            </Link>
            <Link to="/have-it-all" className="btn btn-line-light">
              What winners receive
            </Link>
          </div>
        }
      >
        Eight phases, from nominations in September to Awards Night in Nairobi. The public vote
        counts for 40% of the result and the judges for 60%.
      </PageHero>

      <Section
        tone="cream"
        className="grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] xl:gap-10"
      >
        <nav
          aria-label="Phases"
          className="hidden overflow-hidden rounded-xl bg-ink text-white lg:sticky lg:top-28 lg:block"
        >
          <div className="px-5 pb-4 pt-5">
            <p className="flex items-baseline justify-between font-display font-bold">
              The eight phases
              <span className="text-sm text-gold tabular-nums">
                {current + 1} of {processSteps.length}
              </span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-line">
              <div
                className="h-full rounded-full bg-gold transition-[width] duration-300"
                style={{ width: `${((current + 1) / processSteps.length) * 100}%` }}
              />
            </div>
          </div>
          <ol className="border-t border-ink-line py-2">
            {processSteps.map((step, index) => (
              <li key={step.title}>
                <a
                  href={`#phase-${index + 1}`}
                  aria-current={index === current ? "step" : undefined}
                  className={`flex gap-3 border-l-4 px-4 py-1.5 text-sm leading-snug transition-colors ${index === current ? "border-gold bg-ink-soft font-semibold" : "border-transparent text-white/75 hover:bg-ink-soft hover:text-white"}`}
                >
                  <span className="w-5 shrink-0 tabular-nums text-gold">{index + 1}</span>
                  {step.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0">
          <Facts
            items={[
              ["Phases", "8", ListChecks],
              ["Markets", "8 countries", Globe],
              ["Stages", "Rising and Established", TrendingUp],
              ["Ceremony", "Nairobi, 12 Dec 2026", Trophy],
            ]}
          />
          <ol className="mt-8">
            {processSteps.map((step, index) => (
              <Phase key={step.title} step={step} index={index} />
            ))}
          </ol>
        </div>
      </Section>
      <NominateBand />
    </>
  );
}
