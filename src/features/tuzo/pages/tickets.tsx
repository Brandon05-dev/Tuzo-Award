import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Printer } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { PageHero } from "../components";
import { capacity } from "../demo";
import { event, tickets as allTickets } from "../site";
import { checkPromo } from "../operations";
import { addOrder, liveOrders, makeRef, money, stamp, useStore, type Order } from "../store";
import { Field, inputClass, PayMethod, PayProgress, QrCode, Stepper, Steps } from "../ui";

/** The short version of each ticket's text in `site.ts`. */
const perks: Record<string, string[]> = {
  Regular: ["Founder stories, panel and awards", "Welcome drink", "Open seating"],
  VIP: ["Everything in Regular", "Three-course dinner", "Seat in the VIP section", "Funder hour"],
  VVIP: [
    "Everything in VIP",
    "Front-row table",
    "Drinks all evening",
    "Fast-track entry",
    "Meet the judges",
  ],
  "Early Bird": ["Founder stories, panel and awards", "Welcome drink"],
  Student: ["Founder stories, panel and awards", "Student ID at the door"],
};

const priceOf = (price: string) => Number(price.replace(/\D/g, ""));

/** The pass itself: a flat ink ticket with an accent stub. */
export function Pass({
  name,
  ticket,
  qty,
  reference,
}: {
  name: string;
  ticket: string;
  qty: number;
  reference: string;
}) {
  return (
    <div className="grid overflow-hidden rounded-sm bg-ink text-white sm:grid-cols-[1fr_15rem]">
      <div className="flex flex-col p-6 sm:min-h-64 sm:p-8">
        <img
          src="/brand/logo-gold.png"
          alt="Tuzo Awards"
          width={417}
          height={200}
          className="h-12 w-auto self-start"
        />
        <p className="mt-auto pt-8 font-display text-xl font-extrabold leading-tight tracking-tight">
          {event.name}
        </p>
        <p className="mt-2 text-white/75">
          {event.date}, {event.time}
          <br />
          {event.venue}, Nairobi
        </p>
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-ink-line pt-5">
          <div className="min-w-0">
            <dt className="text-sm text-white/60">Guest</dt>
            <dd className="break-words font-semibold">{name}</dd>
          </div>
          <div>
            <dt className="text-sm text-white/60">Reference</dt>
            <dd className="font-semibold tabular-nums">{reference}</dd>
          </div>
        </dl>
      </div>
      <div className="slant-left flex items-center justify-between gap-5 bg-gold p-6 text-ink sm:flex-col sm:items-end sm:pl-14">
        <div className="sm:self-end sm:text-right">
          <p className="font-display text-lg font-extrabold leading-none">{ticket}</p>
          <p className="mt-2 font-medium">{qty === 1 ? "Admit one" : `Admit ${qty}`}</p>
        </div>
        <QrCode value={reference} className="size-32 shrink-0" />
      </div>
    </div>
  );
}

export function TicketsPage() {
  const [step, setStep] = useState(0);
  const [chosen, setTier] = useState("Regular");
  const { orders, settings, promos } = useStore();
  const [codeText, setCodeText] = useState("");
  const [applied, setApplied] = useState("");
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState("M-Pesa");
  const [values, setValues] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Partial<typeof values>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [paying, setPaying] = useState(false);

  const tickets = allTickets
    .map((item) => {
      const sold = liveOrders(orders)
        .filter((sale) => sale.ticket === item.name)
        .reduce((sum, sale) => sum + sale.qty, 0);
      const left = Math.max(0, (capacity[item.name] ?? 0) - sold);
      return { ...item, left, open: !!settings.sales[item.name] && left > 0 };
    })
    .sort((a, b) => Number(b.open) - Number(a.open));
  const available = tickets.filter((item) => item.open);
  const tier = (available.find((item) => item.name === chosen) ?? available[0])?.name ?? "";

  const ticket = tickets.find((item) => item.name === tier);
  const subtotal = (ticket ? priceOf(ticket.price) : 0) * qty;
  // Checked on every change, so a group code drops off if the number of tickets falls too low.
  const check: ReturnType<typeof checkPromo> = applied
    ? checkPromo(promos, orders, applied, qty)
    : {};
  const discount = check.promo ? Math.round((subtotal * check.promo.percent) / 100) : 0;
  const total = subtotal - discount;

  function submit(formEvent: FormEvent) {
    formEvent.preventDefault();
    const found: Partial<typeof values> = {};
    if (!values.name.trim()) found.name = "Enter the name for the ticket.";
    if (!/^\S+@\S+\.\S+$/.test(values.email))
      found.email = "Enter an email address, like name@example.com.";
    if (values.phone.replace(/\D/g, "").length < 9)
      found.phone = "Enter a phone number with at least 9 digits.";
    setErrors(found);
    if (!Object.keys(found).length) setPaying(true);
  }

  function finish() {
    const next: Order = {
      ref: makeRef("T26"),
      ...values,
      ticket: tier,
      qty,
      total,
      method,
      at: stamp(),
      checkedIn: false,
      ...(check.promo ? { promo: check.promo.code } : {}),
    };
    addOrder(next);
    setOrder(next);
    setPaying(false);
    setStep(2);
    window.scrollTo({ top: 0 });
  }

  const text = (key: keyof typeof values, label: string, type: string, autoComplete: string) => (
    <Field label={label} error={errors[key]} className={key === "name" ? "sm:col-span-2" : ""}>
      {(props) => (
        <input
          {...props}
          type={type}
          autoComplete={autoComplete}
          value={values[key]}
          onChange={(change) => setValues({ ...values, [key]: change.target.value })}
          className={inputClass}
        />
      )}
    </Field>
  );

  return (
    <>
      <PageHero title="Take your seat.">
        {event.name}, {event.date}, {event.time}, at {event.venue}.
      </PageHero>
      <section className="bg-cream">
        <div className="shell py-8 sm:py-12">
          <Steps names={["Choose", "Your details", "Your pass"]} current={step} />

          {step === 2 && order ? (
            <div className="mt-8 max-w-4xl sm:mt-12">
              <h2 className="text-xl sm:text-2xl">You're in, {order.name.split(" ")[0]}.</h2>
              <p className="mt-3 text-muted-foreground">
                We've emailed your pass to {order.email}. Show the code at the door.
              </p>
              <div className="mt-8">
                <Pass
                  name={order.name}
                  ticket={order.ticket}
                  qty={order.qty}
                  reference={order.ref}
                />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-ink cursor-pointer"
                >
                  <Printer aria-hidden="true" className="size-4" /> Print
                </button>
                <Link to="/events" className="btn btn-line">
                  See the programme
                </Link>
              </div>
            </div>
          ) : paying ? (
            <div className="panel mx-auto mt-8 max-w-xl">
              <PayProgress
                method={method}
                phone={values.phone}
                amount={money(total)}
                onDone={finish}
              />
            </div>
          ) : !tier ? (
            <p className="panel mt-12 p-8 text-center text-base sm:p-12">
              Ticket sales are closed.
            </p>
          ) : (
            <div className="mt-8 grid items-start sm:mt-12 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-8">
              {step === 0 ? (
                <div>
                  <h2 className="sr-only">Choose a ticket</h2>
                  <ul className="grid grid-cols-2 gap-3 sm:gap-4">
                    {tickets.map((item) => {
                      const selected = item.name === tier;
                      return (
                        <li key={item.name}>
                          <button
                            type="button"
                            disabled={!item.open}
                            aria-pressed={selected}
                            onClick={() => setTier(item.name)}
                            className={`panel flex h-full w-full flex-col p-3.5 text-left text-sm sm:p-5 transition-colors ${selected ? "border-gold-deep! ring-2 ring-gold" : ""} ${item.open ? "cursor-pointer hover:border-ink" : "cursor-not-allowed bg-transparent! opacity-65 shadow-none!"}`}
                          >
                            <span className="flex w-full flex-wrap items-start justify-between gap-x-3 gap-y-1">
                              <span className="min-w-0 font-display text-base font-bold [overflow-wrap:anywhere]">
                                {item.name}
                              </span>
                              {item.open ? (
                                <span
                                  className={`flex size-6 items-center justify-center rounded-full border ${selected ? "border-gold bg-gold" : "border-input"}`}
                                >
                                  {selected ? (
                                    <Check aria-hidden="true" className="size-4" />
                                  ) : null}
                                </span>
                              ) : (
                                <span className="text-xs">Sales closed</span>
                              )}
                            </span>
                            <span className="mt-1 font-display text-xl font-extrabold tabular-nums sm:text-2xl">
                              {item.price}
                            </span>
                            {item.open ? (
                              <>
                                <span className="mt-4 block space-y-2">
                                  {(perks[item.name] ?? []).map((perk) => (
                                    <span key={perk} className="flex gap-2.5">
                                      <Check
                                        aria-hidden="true"
                                        className="mt-0.5 size-4 shrink-0 text-gold-deep"
                                      />
                                      {perk}
                                    </span>
                                  ))}
                                </span>
                                <span className="mt-auto pt-4 text-xs font-semibold text-muted-foreground">
                                  {item.left} left
                                </span>
                              </>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <form id="ticket-form" noValidate onSubmit={submit} className="panel p-5 sm:p-8">
                  <h2 className="text-xl">Who is it for?</h2>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    {text("name", "Name on the ticket", "text", "name")}
                    {text("email", "Email address", "email", "email")}
                    {text("phone", "Phone number", "tel", "tel")}
                    <div className="sm:col-span-2">
                      <PayMethod value={method} onChange={setMethod} />
                    </div>
                  </div>
                </form>
              )}

              <aside className="overflow-hidden rounded-xl bg-ink text-white lg:sticky lg:top-28">
                <img
                  src="/images/event-poster.webp"
                  alt=""
                  width={1400}
                  height={519}
                  className="aspect-[1400/519] w-full object-cover"
                />
                <div className="p-5 sm:p-6">
                  <h2 className="text-lg">Your order</h2>
                  <p className="mt-1 text-white/70">
                    {event.name}, {event.date}
                  </p>
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <span className="font-semibold">{tier}</span>
                    <Stepper label="Number of tickets" value={qty} max={10} onChange={setQty} />
                  </div>
                  <dl className="mt-6 space-y-2 border-t border-ink-line pt-5 tabular-nums text-white/75">
                    <div className="flex justify-between">
                      <dt>
                        {qty} × {ticket?.price}
                      </dt>
                      <dd>{money(subtotal)}</dd>
                    </div>
                    {check.promo ? (
                      <div className="flex justify-between text-gold">
                        <dt>
                          {check.promo.code}, {check.promo.percent}% off
                        </dt>
                        <dd>−{money(discount)}</dd>
                      </div>
                    ) : null}
                    <div className="flex justify-between">
                      <dt>Booking fees</dt>
                      <dd>None</dd>
                    </div>
                  </dl>
                  <form
                    className="mt-5 border-t border-ink-line pt-5"
                    onSubmit={(promoEvent) => {
                      promoEvent.preventDefault();
                      setApplied(check.promo ? "" : codeText.trim());
                      if (check.promo) setCodeText("");
                    }}
                  >
                    <label htmlFor="promo-code" className="mb-1.5 block text-sm font-semibold">
                      Promo code
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo-code"
                        value={codeText}
                        readOnly={!!check.promo}
                        onChange={(change) => {
                          setCodeText(change.target.value.toUpperCase());
                          setApplied("");
                        }}
                        className={`${inputClass} min-w-0`}
                      />
                      <button
                        type="submit"
                        disabled={!codeText.trim()}
                        className="btn btn-line-light shrink-0 cursor-pointer disabled:opacity-40"
                      >
                        {check.promo ? "Remove" : "Apply"}
                      </button>
                    </div>
                    <p role="status" className="mt-1.5 text-sm text-gold empty:hidden">
                      {check.error}
                    </p>
                  </form>
                  <p className="mt-5 flex items-baseline justify-between border-t border-ink-line pt-5">
                    <span>Total</span>
                    <span className="font-display text-2xl font-extrabold tabular-nums text-gold">
                      {money(total)}
                    </span>
                  </p>
                  {step === 0 ? (
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="btn btn-gold mt-6 hidden w-full cursor-pointer lg:inline-flex"
                    >
                      Continue <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="submit"
                        form="ticket-form"
                        className="btn btn-gold mt-6 w-full cursor-pointer"
                      >
                        Pay {money(total)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="btn btn-line-light mt-2 w-full cursor-pointer"
                      >
                        Back
                      </button>
                    </>
                  )}
                </div>
              </aside>
              {step === 0 ? (
                <div className="sticky bottom-[var(--tabs)] z-20 -mx-5 flex items-center justify-between gap-4 border-t border-border bg-white px-5 py-3 sm:-mx-8 sm:px-8 lg:hidden">
                  <p className="min-w-0 leading-tight">
                    <span className="block truncate text-sm">
                      {qty} × {tier}
                    </span>
                    <span className="font-display text-base font-extrabold tabular-nums">
                      {money(total)}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn btn-gold shrink-0 cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
