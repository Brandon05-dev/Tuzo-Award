import { Link } from "@tanstack/react-router";

import { NominateBand, PageHero, Section, SectionHead } from "../components";
import {
  EventFeature,
  Impact,
  Markets,
  PastWinners,
  PlatformFeatures,
  Story,
  Vision,
} from "../sections";

export function AboutPage() {
  return (
    <>
      <PageHero
        title="About the Tuzo Awards."
        aside={
          <div className="flex flex-wrap gap-3">
            <Link to="/nominees" className="btn btn-gold">
              Meet the nominees
            </Link>
            <Link to="/award-process" className="btn btn-line-light">
              View the process
            </Link>
          </div>
        }
      >
        Awards for young African entrepreneurs and changemakers, run on Tuzo, the awards platform
        from Brantech Solutions. This site is a demo: every nominee and figure is made up.
      </PageHero>

      <Section>
        <Story />
      </Section>

      <Section tone="ink">
        <Impact wide />
      </Section>

      <Section tone="gold" className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div>
          <h2 className="text-2xl leading-tight sm:text-3xl">Built Here</h2>
          <p className="mt-2 font-medium">The theme for 2026</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {["Local roots", "Real customers", "Room to grow"].map((word) => (
            <li
              key={word}
              className="slant-left rounded-lg bg-ink px-5 py-6 font-display text-lg font-bold text-white sm:pl-12"
            >
              {word}
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <PlatformFeatures />
      </Section>

      <Section tone="cream">
        <EventFeature />
      </Section>

      <Section>
        <SectionHead
          title="Past winners"
          action={
            <Link to="/previous-winners" className="btn btn-line">
              All previous winners
            </Link>
          }
        >
          Every name was nominated by people who knew their work.
        </SectionHead>
        <PastWinners />
      </Section>

      <Section tone="cream">
        <SectionHead title="Where we work">
          Eight African countries, with voting in each country's own currency.
        </SectionHead>
        <Markets />
      </Section>

      <Vision />
      <NominateBand />
    </>
  );
}
