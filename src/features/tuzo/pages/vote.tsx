import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { VOTE_PRICE } from "../demo";
import { nominees } from "../nominees";
import { Flag, PageHero, Portrait, RateCard, Section } from "../components";
import {
  categories,
  categoryTitle,
  countryNames,
  stages,
  voteRates,
  type Nominee,
  type Stage,
} from "../site";
import { addBallot, makeRef, money, stamp, useStore } from "../store";
import { Choice, Field, inputClass, PayMethod, PayProgress, Stepper } from "../ui";

function Ballot({ nominee, onClose }: { nominee: Nominee; onClose: () => void }) {
  const [votes, setVotes] = useState(10);
  const [rate, setRate] = useState(0);
  const [method, setMethod] = useState("M-Pesa");
  const [reference, setReference] = useState("");
  const { currency, price } = voteRates[rate] ?? { currency: "KES", price: 30 };
  const total = money(votes * price, currency);
  const [phone, setPhone] = useState("0712 345 678");
  const [phoneError, setPhoneError] = useState("");
  const [paying, setPaying] = useState(false);
  const { settings } = useStore();

  function finish() {
    const ref = makeRef("V26");
    addBallot({
      ref,
      nomineeId: nominee.id,
      votes,
      amount: votes * VOTE_PRICE,
      total: currency === "KES" ? "" : total,
      voter: `•••• ••• ${phone.replace(/\D/g, "").slice(-3) || "000"}`,
      method,
      status: "Paid",
      at: stamp(),
    });
    setPaying(false);
    setReference(ref);
  }

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-[4.5rem_1fr] items-center gap-4 bg-ink p-5 pr-14 sm:grid-cols-[5.5rem_1fr] text-white">
        <Portrait nominee={nominee} className="rounded-md" />
        <div className="min-w-0">
          <DialogTitle className="font-display text-lg font-extrabold leading-tight tracking-tight text-white sm:text-xl">
            {nominee.name}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-white/75">
            {nominee.company}
          </DialogDescription>
          <p className="mt-3 flex items-center gap-2 text-sm">
            <Flag code={nominee.country} /> {countryNames[nominee.country]}
          </p>
        </div>
      </div>

      {reference ? (
        <div className="flex flex-1 flex-col p-6">
          <span className="flex size-14 items-center justify-center bg-gold">
            <Check aria-hidden="true" className="size-7" />
          </span>
          <h2 className="mt-6 text-xl">Your {votes === 1 ? "vote is" : "votes are"} in.</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            You gave {nominee.name} {votes} {votes === 1 ? "vote" : "votes"}. Vote counts stay
            private to each nominee until the results are announced.
          </p>
          <dl className="mb-8 mt-6 divide-y divide-border border-y border-border tabular-nums">
            {[
              ["Receipt", reference],
              ["Paid", total],
              ["With", method],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={onClose} className="btn btn-ink mt-auto cursor-pointer">
            Back to nominees
          </button>
        </div>
      ) : paying ? (
        <PayProgress method={method} phone={phone} amount={total} onDone={finish} />
      ) : !settings.voting ? (
        <div className="p-6">
          <h2 className="text-xl">Voting is closed.</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Thank you to everyone who voted. Winners are announced at the awards ceremony in Nairobi
            on 12 December 2026.
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
          <p className="text-muted-foreground">
            {categoryTitle(nominee.category)}, {nominee.stage}
          </p>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">How many votes?</legend>
            <div className="grid grid-cols-4 gap-2">
              {[1, 10, 50, 100].map((count) => (
                <Choice
                  key={count}
                  selected={votes === count}
                  onSelect={() => setVotes(count)}
                  className="text-center font-display text-lg font-bold"
                >
                  {count}
                </Choice>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4">
              <Stepper label="Votes" value={votes} max={1000} onChange={setVotes} />
              <span className="text-sm text-muted-foreground">or set your own number</span>
            </div>
          </fieldset>
          <Field label="Where are you voting from?">
            {(props) => (
              <select
                {...props}
                value={rate}
                onChange={(change) => setRate(Number(change.target.value))}
                className={inputClass}
              >
                {voteRates.map((item, index) => (
                  <option key={item.label} value={index}>
                    {item.label}: {money(item.price, item.currency)} a vote
                  </option>
                ))}
              </select>
            )}
          </Field>
          <PayMethod value={method} onChange={setMethod} />
          {method === "Card" ? null : (
            <Field label="Phone number to charge" error={phoneError || undefined}>
              {(props) => (
                <input
                  {...props}
                  type="tel"
                  value={phone}
                  onChange={(change) => setPhone(change.target.value)}
                  className={inputClass}
                />
              )}
            </Field>
          )}
          <div className="rounded-lg bg-cream p-4">
            <p className="flex items-baseline justify-between">
              <span>Total</span>
              <span className="font-display text-2xl font-extrabold tabular-nums">{total}</span>
            </p>
            <button
              type="button"
              className="btn btn-gold mt-4 w-full cursor-pointer"
              onClick={() => {
                const bad = method !== "Card" && phone.replace(/\D/g, "").length < 9;
                setPhoneError(bad ? "Enter a phone number with at least 9 digits." : "");
                if (!bad) setPaying(true);
              }}
            >
              Pay {total}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function VotePage({
  nomineeId,
  category,
  onSelect,
  onCategory,
}: {
  nomineeId: string;
  category: string;
  onSelect: (id: string) => void;
  onCategory: (slug: string) => void;
}) {
  const [stage, setStage] = useState<Stage>("Rising");
  const [country, setCountry] = useState("");
  const [query, setQuery] = useState("");
  const { settings } = useStore();
  const selected = nominees.find((nominee) => nominee.id === nomineeId);

  const inCategory = useMemo(
    () => nominees.filter((nominee) => nominee.category === category),
    [category],
  );
  const countryOptions = [...new Set(inCategory.map((nominee) => nominee.country))].sort();
  const text = query.trim().toLowerCase();
  const shown = text
    ? nominees
        .filter((nominee) => `${nominee.name} ${nominee.company}`.toLowerCase().includes(text))
        .slice(0, 48)
    : inCategory.filter(
        (nominee) => nominee.stage === stage && (!country || nominee.country === country),
      );
  const ranked = [...shown].sort((a, b) => a.name.localeCompare(b.name, "en"));

  const pickCategory = (slug: string) => {
    onCategory(slug);
    setCountry("");
    setQuery("");
  };

  return (
    <>
      <PageHero
        title="Cast your vote."
        aside={
          <p className="inline-block bg-gold px-4 py-2.5 font-semibold text-ink">
            {settings.voting ? "Voting closes on 6 December" : "Voting is closed"}
          </p>
        }
      >
        Pick a founder, choose how many votes to give, and pay from your phone. No account needed.
      </PageHero>
      <section className="bg-cream">
        <div className="shell grid items-start gap-6 py-8 sm:py-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[18rem_minmax(0,1fr)]">
          <div className="space-y-4 lg:sticky lg:top-28">
            <div className="panel p-4">
              <Field label="Find a nominee">
                {(props) => (
                  <span className="relative block">
                    <Search
                      aria-hidden="true"
                      className="absolute left-3.5 top-3.5 size-5 text-muted-foreground"
                    />
                    <input
                      {...props}
                      type="search"
                      placeholder="Name or company"
                      value={query}
                      onChange={(change) => setQuery(change.target.value)}
                      className={`${inputClass} pl-11`}
                    />
                  </span>
                )}
              </Field>
              <Field label="Category" className="mt-4 lg:hidden">
                {(props) => (
                  <select
                    {...props}
                    value={category}
                    onChange={(change) => pickCategory(change.target.value)}
                    className={inputClass}
                  >
                    {categories.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Country" className="mt-4">
                {(props) => (
                  <select
                    {...props}
                    value={country}
                    disabled={!!text}
                    onChange={(change) => setCountry(change.target.value)}
                    className={inputClass}
                  >
                    <option value="">All countries</option>
                    {countryOptions.map((code) => (
                      <option key={code} value={code}>
                        {countryNames[code]}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
            <nav aria-label="Categories" className="panel hidden p-2 lg:block">
              <ul>
                {categories.map((item, index) => {
                  const current = item.slug === category && !text;
                  return (
                    <li key={item.slug}>
                      <button
                        type="button"
                        aria-pressed={current}
                        onClick={() => pickCategory(item.slug)}
                        className={`flex w-full cursor-pointer gap-3 rounded-md px-3 py-1.5 text-left leading-snug transition-colors ${current ? "bg-ink font-semibold text-white" : "hover:bg-cream"}`}
                      >
                        <span
                          className={`w-5 shrink-0 text-xs leading-[1.45rem] tabular-nums ${current ? "text-gold" : "text-gold-deep"}`}
                        >
                          {index + 1}
                        </span>
                        {item.title}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl">
                  {text ? "Search results" : categoryTitle(category)}
                </h2>
                <p className="mt-1.5 text-muted-foreground">
                  {ranked.length} {ranked.length === 1 ? "nominee" : "nominees"}, listed A–Z. Vote
                  counts are private.{" "}
                  <Link
                    to="/trending"
                    className="font-semibold text-ink underline underline-offset-4"
                  >
                    See who is trending
                  </Link>
                </p>
              </div>
              {text ? null : (
                <div
                  role="group"
                  aria-label="Stage"
                  className="flex rounded-md border border-border bg-white p-1"
                >
                  {stages.map(({ name }) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={stage === name}
                      onClick={() => setStage(name)}
                      className={`min-h-10 cursor-pointer rounded-sm px-4 font-semibold transition-colors ${stage === name ? "bg-ink text-white" : "hover:bg-cream"}`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {ranked.length ? (
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {ranked.map((nominee) => (
                  <li key={nominee.id} className="panel flex min-w-0 flex-col overflow-hidden">
                    <Link
                      to="/nominees/$id"
                      params={{ id: nominee.id }}
                      className="group block overflow-hidden"
                    >
                      <Portrait
                        nominee={nominee}
                        className="aspect-square transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-3 sm:p-4">
                      <h3 className="text-sm leading-snug tracking-normal sm:text-base">
                        {nominee.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {nominee.company}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs">
                        <Flag code={nominee.country} /> {countryNames[nominee.country]}
                      </p>
                      <div className="mt-auto pt-3">
                        <button
                          type="button"
                          onClick={() => onSelect(nominee.id)}
                          className="btn btn-ink w-full cursor-pointer px-2! hover:bg-gold! hover:text-ink!"
                        >
                          {settings.voting ? "Vote" : "View"}
                          <span className="sr-only"> for {nominee.name}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="panel mt-6 px-6 py-16 text-center text-base text-muted-foreground">
                No nominees here. Try another country, stage or search.
              </p>
            )}
          </div>
        </div>
      </section>
      <Section tone="ink" className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="text-2xl">Vote across 13 markets.</h2>
          <p className="mt-3 leading-relaxed text-white/80">
            Pick a nominee, choose how many votes, and pay in under a minute. No account needed.
            Signed-up voters also get a free daily vote, and can buy credits to split between
            nominees.
          </p>
          <ol className="mt-6 space-y-3">
            {["Find a nominee", "Choose your votes", "Pay", "Get your receipt"].map(
              (name, index) => (
                <li key={name} className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center bg-gold font-bold text-ink">
                    {index + 1}
                  </span>
                  {name}
                </li>
              ),
            )}
          </ol>
        </div>
        <div>
          <RateCard />
          <p className="mt-4 text-sm text-white/70">
            Prices from the current rate card. The minimum purchase is one vote per payment.
          </p>
        </div>
      </Section>
      <Dialog open={!!selected} onOpenChange={(open) => !open && onSelect("")}>
        <DialogContent className="bottom-0 top-auto block max-h-[92svh] w-full max-w-none translate-y-0 gap-0 overflow-y-auto rounded-t-xl border-0 p-0 sm:bottom-auto sm:top-1/2 sm:max-w-md sm:-translate-y-1/2 sm:rounded-xl [&>button]:z-10 [&>button]:flex [&>button]:size-10 [&>button]:items-center [&>button]:justify-center [&>button]:text-white">
          {selected ? (
            <Ballot key={selected.id} nominee={selected} onClose={() => onSelect("")} />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
