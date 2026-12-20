import { useState } from "react";
import { ArrowLeft, Check, Copy, Download, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Flag, NomineeCard, Portrait, SectionHead, Section } from "../components";
import { nominees } from "../nominees";
import type { NomineeProfile } from "../profiles";
import { categoryTitle, countryNames, type Nominee } from "../site";
import { useStore } from "../store";

export function NomineePage({ nominee, profile }: { nominee: Nominee; profile: NomineeProfile }) {
  const { settings } = useStore();
  const [copied, setCopied] = useState(false);
  const peers = nominees.filter(
    (item) =>
      item.id !== nominee.id && item.category === nominee.category && item.stage === nominee.stage,
  );
  const start = Math.max(
    0,
    peers.findIndex((item) => item.name.localeCompare(nominee.name, "en") > 0),
  );
  const others = [...peers.slice(start), ...peers.slice(0, start)].slice(0, 4);
  const facts: [string, string][] = [
    ["Company", nominee.company],
    ["Category", categoryTitle(nominee.category)],
    ["Stage", nominee.stage],
    ["Country", countryNames[nominee.country] ?? nominee.country],
    ...(profile.founded ? [["Founded", profile.founded] as [string, string]] : []),
    ...(profile.team ? [["Team size", profile.team] as [string, string]] : []),
  ];
  return (
    <>
      <section className="bg-ink text-white">
        <div className="shell grid gap-8 py-8 sm:grid-cols-[14rem_minmax(0,1fr)] sm:py-12 lg:grid-cols-[18rem_minmax(0,1fr)_10rem] lg:gap-14 xl:grid-cols-[18rem_minmax(0,1fr)_12rem]">
          <Portrait nominee={nominee} className="cut mx-auto max-w-64 sm:max-w-none" />
          <div className="self-center">
            <Link
              to="/categories/$slug"
              params={{ slug: nominee.category }}
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-gold"
            >
              <ArrowLeft aria-hidden="true" className="size-4" /> All{" "}
              {categoryTitle(nominee.category)} nominees
            </Link>
            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">{nominee.name}</h1>
            <p className="mt-1 break-words text-base text-gold">{nominee.company}</p>
            <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-white/85">
              <span className="flex items-center gap-2">
                <Flag code={nominee.country} /> {countryNames[nominee.country]}
              </span>
              <span>{nominee.stage} stage</span>
              <span>Official nominee</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/vote"
                search={{ category: nominee.category, nominee: nominee.id }}
                className="btn btn-gold"
              >
                {settings.voting ? `Vote for ${nominee.name.split(" ")[0]}` : "Voting is closed"}
              </Link>
              <button
                type="button"
                className="btn btn-line-light cursor-pointer"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(window.location.href)
                    .then(() => setCopied(true))
                }
              >
                {copied ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
                {copied ? "Link copied" : "Copy link"}
              </button>
              <button
                type="button"
                className="btn btn-line-light cursor-pointer"
                onClick={() =>
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(`${nominee.name} is a Tuzo Awards 2026 nominee: ${window.location.href}`)}`,
                    "_blank",
                    "noopener",
                  )
                }
              >
                <MessageCircle aria-hidden="true" className="size-4" /> WhatsApp
              </button>
              <Link to="/posters/$id" params={{ id: nominee.id }} className="btn btn-line-light">
                <Download aria-hidden="true" className="size-4" /> Get posters
              </Link>
            </div>
          </div>
          <img
            src="/images/badge-nominee.webp"
            alt="Tuzo Awards 2026 official nominee badge"
            width={600}
            height={600}
            className="hidden self-center lg:block"
          />
        </div>
        <div aria-hidden="true" className="h-1.5 bg-gold" />
      </section>

      <Section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div>
          <h2 className="text-xl sm:text-2xl">About {nominee.name.split(" ")[0]}</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-ink/85">
            {(profile.about ?? "This nominee hasn't added their story yet.")
              .split("\n")
              .map((paragraph, index) => (
                <p key={index} className="break-words">
                  {paragraph}
                </p>
              ))}
          </div>
        </div>
        <aside className="self-start border-t-4 border-gold bg-cream p-5 sm:p-6">
          <h2 className="text-base">Business</h2>
          <dl className="mt-2 divide-y divide-border">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm">
            Is this you?{" "}
            <Link to="/portal" className="font-semibold underline underline-offset-4">
              Open the nominee portal
            </Link>
          </p>
        </aside>
      </Section>

      {others.length ? (
        <Section tone="cream">
          <SectionHead
            title="Others in this category"
            action={
              <Link
                to="/categories/$slug"
                params={{ slug: nominee.category }}
                className="btn btn-line"
              >
                See all
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {others.map((item) => (
              <NomineeCard key={item.id} nominee={item} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
