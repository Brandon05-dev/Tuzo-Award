import { CalendarDays, Check, Clock, MapPin, Trophy } from "lucide-react";
import { Link } from "@tanstack/react-router";

import {
  EventStatus,
  Facts,
  PageHero,
  Section,
  SectionHead,
  TicketButton,
  useEventPhase,
} from "../components";
import { programmeIcons } from "../sections";
import { event, programme, tickets } from "../site";
import { useStore } from "../store";
import { Tag } from "../ui";

export function EventsPage() {
  const phase = useEventPhase();
  const { settings } = useStore();
  const isOnSale = (name: string) => !!settings.sales[name] && phase !== "after";
  const onSale = tickets.filter((ticket) => isOnSale(ticket.name));
  const closed = tickets.filter((ticket) => !isOnSale(ticket.name));
  return (
    <>
      <PageHero photo="ke" title={`${event.name}: ${event.theme}`} aside={<EventStatus onDark />}>
        {event.date}, {event.time}. {event.venue}, {event.address}.
      </PageHero>
      <Section tone="cream" className="py-8! sm:py-10!">
        <Facts
          items={[
            ["Date", event.date, CalendarDays],
            ["Time", event.time, Clock],
            ["Venue", event.venue, MapPin],
            ["Awards", "12 categories, 24 winners", Trophy],
          ]}
        />
      </Section>
      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <img
              src="/images/event-poster.webp"
              alt="Save the date: Tuzo Awards Night 2026, 12 December 2026, Kilele Hall, Nairobi"
              width={1400}
              height={519}
              className="w-full rounded-xl border border-border shadow-[0_16px_48px_oklch(0.235_0.045_265/12%)]"
            />
            <h2 className="mt-8 text-2xl leading-tight sm:text-3xl">
              One evening for the people building here.
            </h2>
            <p className="mt-5 border-l-4 border-gold pl-5 text-lg leading-relaxed">
              Tuzo Awards Night brings the 2026 nominees, the judges, sponsors, funders and guests
              together at Kilele Hall in Nairobi for one evening of stories, food, music and the
              awards.
            </p>
            <div className="mt-5 space-y-4 leading-relaxed text-muted-foreground">
              <p>
                This year's theme, "Built Here", celebrates businesses that are designed, run and
                staffed by people from the communities they serve.
              </p>
              <p>
                The evening ends with the awards: a Rising and an Established winner in each of the
                12 categories, and the Young Entrepreneur of the Year.
              </p>
            </div>
            <TicketButton className="mt-7" />
          </div>
          <aside className="flex flex-col overflow-hidden rounded-xl bg-ink text-white">
            <div className="p-6 sm:p-8">
              <h2 className="text-xl">On the programme</h2>
              <ul className="mt-4 divide-y divide-ink-line">
                {programme.map((item, index) => {
                  const Icon = programmeIcons[index] ?? Trophy;
                  return (
                    <li key={item} className="flex items-center gap-4 py-3 font-semibold">
                      <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" /> {item}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-auto bg-gold p-6 text-ink sm:p-8">
              <h2 className="text-xl">Where it is</h2>
              <p className="mt-2 leading-relaxed">
                {event.venue}, {event.address}.
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ink mt-5"
              >
                <MapPin aria-hidden="true" className="size-4" /> Open in Maps
              </a>
            </div>
          </aside>
        </div>
      </Section>
      <Section tone="cream">
        <SectionHead title="Tickets">
          {onSale.length
            ? "Choose how close to the stage you want to be."
            : "Ticket sales have closed."}
        </SectionHead>
        {onSale.length ? (
          <div className="mt-8 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {onSale.map((ticket) => {
              const top = ticket.name === "VIP";
              return (
                <article
                  key={ticket.name}
                  className={`flex flex-col rounded-xl shadow-[0_16px_48px_oklch(0.235_0.045_265/12%)] ${top ? "bg-ink text-white" : "bg-white"}`}
                >
                  <div className="p-6 sm:p-8">
                    <h3 className="text-xl">{ticket.name}</h3>
                    <p
                      className={`mt-2 font-display text-4xl font-extrabold tabular-nums ${top ? "text-gold" : ""}`}
                    >
                      {ticket.price}
                    </p>
                    <p className={`text-sm ${top ? "text-white/75" : "text-muted-foreground"}`}>
                      a person
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className={`relative border-t-2 border-dashed ${top ? "border-ink-line" : "border-input"}`}
                  >
                    <span className="absolute -left-3 -top-3 size-6 rounded-full bg-cream" />
                    <span className="absolute -right-3 -top-3 size-6 rounded-full bg-cream" />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <ul className="space-y-3">
                      {ticket.features.map((feature) => (
                        <li key={feature} className="flex gap-3 leading-snug">
                          <Check
                            aria-hidden="true"
                            strokeWidth={2.5}
                            className={`mt-0.5 size-5 shrink-0 ${top ? "text-gold" : "text-gold-deep"}`}
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-8">
                      <Link to="/tickets" className={`btn w-full ${top ? "btn-gold" : "btn-ink"}`}>
                        Get tickets
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
        {closed.length ? (
          <>
            <h3 className="mt-10 text-lg">Earlier releases, now closed</h3>
            <ul className="mt-4 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
              {closed.map((ticket) => (
                <li key={ticket.name} className="bg-white p-5 sm:p-6">
                  <p className="flex items-start justify-between gap-3">
                    <span className="font-display text-lg font-bold">{ticket.name}</span>
                    <Tag>Sales closed</Tag>
                  </p>
                  <p className="mt-1 font-semibold tabular-nums text-muted-foreground">
                    {ticket.price}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {ticket.text}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Section>
    </>
  );
}
