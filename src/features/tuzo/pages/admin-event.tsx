import { useState } from "react";
import { Check, Plus, Sparkles, X } from "lucide-react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { loadImage } from "../canvas";
import { autoSeat, NOMINEE_PASS, packages, seatsTaken, seatTables } from "../operations";
import {
  liveOrders,
  makeRef,
  money,
  savePromo,
  saveSeating,
  saveSponsor,
  useStore,
  type Sponsor,
} from "../store";
import { Choice, Field, Initials, inputClass, Kpi, Meter, Panel, Table, Tag } from "../ui";

/** Shrinks a logo in the browser so it can be kept with the sponsor. */
async function shrinkLogo(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const scale = Math.min(1, 240 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

const payment = (item: Sponsor) =>
  item.paid >= item.value ? "Paid" : item.paid ? "Part paid" : "Not paid";
const paymentTone = { Paid: "green", "Part paid": "gold", "Not paid": "red" } as const;

function Logo({ item }: { item: Sponsor }) {
  return item.logo ? (
    <img src={item.logo} alt="" className="size-12 shrink-0 rounded-lg object-contain" />
  ) : (
    <Initials name={item.name} />
  );
}

function SponsorSheet({ item }: { item: Sponsor }) {
  const left = item.value - item.paid;
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const paid = Number(amount || left);
  return (
    <>
      <div className="flex items-center gap-4 pr-8">
        <Logo item={item} />
        <div className="min-w-0">
          <SheetTitle className="font-display text-2xl font-extrabold tracking-tight">
            {item.name}
          </SheetTitle>
          <SheetDescription className="break-words text-base">
            {item.tier}, {item.contact}
          </SheetDescription>
        </div>
      </div>
      <Field
        label="Logo"
        className="mt-6"
        error={error || undefined}
        hint="PNG or JPG. It stays in this browser."
      >
        {(props) => (
          <input
            {...props}
            type="file"
            accept="image/*"
            className={`${inputClass} py-2.5`}
            onChange={(change) => {
              const file = change.target.files?.[0];
              if (!file) return;
              setError("");
              shrinkLogo(file)
                .then((logo) => saveSponsor({ ...item, logo }, `Added a logo for ${item.name}`))
                .catch(() => setError("That picture couldn't be read. Try a PNG or JPG."));
            }}
          />
        )}
      </Field>
      <h3 className="mt-6 text-base">Payment</h3>
      <div className="mt-3 rounded-lg border border-border p-4">
        <p className="mb-3 flex justify-between gap-4 tabular-nums">
          <strong>{money(item.paid)}</strong>
          <span className="text-muted-foreground">of {money(item.value)}</span>
        </p>
        <Meter value={(item.paid / item.value) * 100} label="Paid so far" />
        {left > 0 ? (
          <form
            className="mt-4 flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!(paid > 0) || paid > left) return;
              saveSponsor(
                { ...item, paid: item.paid + paid },
                `Recorded ${money(paid)} from ${item.name}`,
              );
              setAmount("");
            }}
          >
            <Field label="Payment received, KES" className="min-w-36 flex-1">
              {(props) => (
                <input
                  {...props}
                  inputMode="numeric"
                  placeholder={String(left)}
                  value={amount}
                  onChange={(change) => setAmount(change.target.value.replace(/\D/g, ""))}
                  className={inputClass}
                />
              )}
            </Field>
            <button
              type="submit"
              disabled={!(paid > 0) || paid > left}
              className="btn btn-gold min-h-12 cursor-pointer disabled:opacity-40"
            >
              Record
            </button>
          </form>
        ) : null}
      </div>
      <h3 className="mt-6 text-base">Promised benefits</h3>
      <div className="mt-3 divide-y divide-border rounded-lg border border-border">
        {item.benefits.map((benefit, index) => (
          <label
            key={benefit.label}
            className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2"
          >
            <input
              type="checkbox"
              checked={benefit.done}
              onChange={() =>
                saveSponsor(
                  {
                    ...item,
                    benefits: item.benefits.map((other, at) =>
                      at === index ? { ...other, done: !other.done } : other,
                    ),
                  },
                  `${benefit.done ? "Reopened" : "Delivered"} “${benefit.label}” for ${item.name}`,
                )
              }
              className="size-5 shrink-0 accent-ink"
            />
            <span className={benefit.done ? "text-muted-foreground line-through" : ""}>
              {benefit.label}
            </span>
          </label>
        ))}
      </div>
    </>
  );
}

function NewSponsor({ onDone }: { onDone: (id: string) => void }) {
  const [draft, setDraft] = useState({ name: "", contact: "", tier: "Gold" });
  const chosen = packages[draft.tier];
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.name.trim() || !chosen) return;
        const id = makeRef("S");
        saveSponsor(
          {
            ...draft,
            id,
            name: draft.name.trim(),
            value: chosen.value,
            paid: 0,
            logo: "",
            benefits: chosen.benefits.map((label) => ({ label, done: false })),
          },
          `Added ${draft.name.trim()} as a ${draft.tier} sponsor`,
        );
        onDone(id);
      }}
    >
      <SheetTitle className="font-display text-2xl font-extrabold tracking-tight">
        Add a sponsor
      </SheetTitle>
      <SheetDescription className="text-base">
        Their package sets the price and benefits.
      </SheetDescription>
      <div className="mt-6 grid gap-5">
        <Field label="Company">
          {(props) => (
            <input
              {...props}
              required
              value={draft.name}
              onChange={(change) => setDraft({ ...draft, name: change.target.value })}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Contact email">
          {(props) => (
            <input
              {...props}
              type="email"
              required
              value={draft.contact}
              onChange={(change) => setDraft({ ...draft, contact: change.target.value })}
              className={inputClass}
            />
          )}
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Package</legend>
          <div className="grid gap-2">
            {Object.entries(packages).map(([tier, item]) => (
              <Choice
                key={tier}
                selected={draft.tier === tier}
                onSelect={() => setDraft({ ...draft, tier })}
              >
                <span className="flex justify-between gap-4 font-semibold tabular-nums">
                  <span>{tier}</span>
                  <span>{money(item.value)}</span>
                </span>
                <span className="mt-1 block text-sm">{item.benefits.join(", ")}</span>
              </Choice>
            ))}
          </div>
        </fieldset>
      </div>
      <button type="submit" className="btn btn-gold mt-6 w-full cursor-pointer">
        Add sponsor
      </button>
    </form>
  );
}

export function Sponsors() {
  const { sponsors } = useStore();
  const [open, setOpen] = useState("");
  const active = sponsors.find((item) => item.id === open);
  const value = sponsors.reduce((sum, item) => sum + item.value, 0);
  const paid = sponsors.reduce((sum, item) => sum + item.paid, 0);
  const benefits = sponsors.flatMap((item) => item.benefits);
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi label="Sponsorship agreed" value={money(value)} note="Sample sponsors and prices" />
        <Kpi label="Received" value={money(paid)} note={`${money(value - paid)} still due`} />
        <Kpi
          label="Benefits delivered"
          value={`${benefits.filter((item) => item.done).length} of ${benefits.length}`}
        />
      </div>
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen("new")} className="btn btn-ink cursor-pointer">
          <Plus aria-hidden="true" className="size-4" /> Add sponsor
        </button>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {sponsors.map((item) => {
          const done = item.benefits.filter((benefit) => benefit.done).length;
          return (
            <li key={item.id} className="flex flex-col dash-card p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <Logo item={item} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg leading-tight">{item.name}</h2>
                  <p className="text-sm text-muted-foreground">{item.tier}</p>
                </div>
                <Tag tone={paymentTone[payment(item)]}>{payment(item)}</Tag>
              </div>
              <p className="mt-5 font-display text-xl font-extrabold tabular-nums">
                {money(item.value)}
              </p>
              <p className="mb-2 mt-4 flex justify-between gap-4 text-sm">
                <span>Benefits delivered</span>
                <span className="tabular-nums">
                  {done} of {item.benefits.length}
                </span>
              </p>
              <Meter value={(done / item.benefits.length) * 100} label="Benefits delivered" />
              <button
                type="button"
                onClick={() => setOpen(item.id)}
                className="btn btn-line mt-6 cursor-pointer"
              >
                Manage<span className="sr-only"> {item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Sheet open={!!active || open === "new"} onOpenChange={(next) => !next && setOpen("")}>
        <SheetContent className="w-full overflow-y-auto p-5 sm:max-w-lg sm:p-7">
          {active ? (
            <SponsorSheet key={active.id} item={active} />
          ) : (
            <NewSponsor onDone={setOpen} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function Seating() {
  const { orders, seating } = useStore();
  const [chosen, setChosen] = useState("");
  const [query, setQuery] = useState("");
  const guests = liveOrders(orders);
  const waiting = guests.filter((order) => !seating[order.ref]);
  const total = guests.reduce((sum, order) => sum + order.qty, 0);
  const seated = total - waiting.reduce((sum, order) => sum + order.qty, 0);
  const seats = seatTables.reduce((sum, table) => sum + table.seats, 0);
  const party = waiting.find((order) => order.ref === chosen);
  const shown = waiting.filter((order) =>
    `${order.name} ${order.ticket}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi label="Guests seated" value={`${seated} of ${total}`} />
        <Kpi label="Bookings waiting" value={String(waiting.length)} />
        <Kpi label="Seats" value={String(seats)} note={`${seatTables.length} tables of 8`} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!waiting.length}
          onClick={() => {
            saveSeating(autoSeat(guests, seating), "Seated waiting guests automatically");
            setChosen("");
          }}
          className="btn btn-gold cursor-pointer disabled:opacity-40"
        >
          <Sparkles aria-hidden="true" className="size-4" /> Seat everyone waiting
        </button>
        <button
          type="button"
          disabled={!seated}
          onClick={() => {
            if (window.confirm("Clear the whole seating plan?"))
              saveSeating({}, "Cleared the seating plan");
          }}
          className="btn btn-line cursor-pointer bg-white disabled:opacity-40"
        >
          Clear plan
        </button>
      </div>
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Panel
          title="Waiting for a table"
          note="Choose a booking, then choose a table."
          className="xl:sticky xl:top-6"
        >
          <input
            type="search"
            aria-label="Search waiting guests"
            placeholder="Search guests"
            value={query}
            onChange={(change) => setQuery(change.target.value)}
            className={inputClass}
          />
          <ul className="mt-4 max-h-96 space-y-2 overflow-y-auto pr-1">
            {shown.map((order) => (
              <li key={order.ref}>
                <Choice
                  selected={chosen === order.ref}
                  onSelect={() => setChosen(chosen === order.ref ? "" : order.ref)}
                  className="w-full"
                >
                  <span className="flex justify-between gap-3 font-semibold">
                    {order.name}
                    <span className="shrink-0 tabular-nums">× {order.qty}</span>
                  </span>
                  <span className="block text-sm">
                    {order.ticket}
                    {order.note ? `, ${order.note}` : ""}
                  </span>
                </Choice>
              </li>
            ))}
          </ul>
          {waiting.length ? null : <p className="mt-2">Everyone has a table.</p>}
        </Panel>
        <div className="space-y-6">
          <p aria-live="polite" className="font-medium">
            {party
              ? `Choose a table for ${party.name}, party of ${party.qty}.`
              : "The stage is at the top."}
          </p>
          <p className="rounded-lg bg-ink py-3 text-center font-display font-bold text-gold">
            Stage
          </p>
          {(["Front", "VIP", "Main"] as const).map((area) => (
            <section key={area}>
              <h2 className="mb-3 text-base">
                {area === "Front"
                  ? "Front, for VVIP guests and nominees"
                  : area === "VIP"
                    ? "VIP"
                    : "Main floor"}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                {seatTables
                  .filter((table) => table.area === area)
                  .map((table) => {
                    const here = guests.filter((order) => seating[order.ref] === table.id);
                    const taken = seatsTaken(guests, seating, table.id);
                    const fits = !!party && taken + party.qty <= table.seats;
                    return (
                      <li
                        key={table.id}
                        className={`flex flex-col rounded-xl border bg-white p-4 ${fits ? "border-gold-deep" : "border-border"}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-base">Table {table.id}</h3>
                          <span className="text-sm tabular-nums text-muted-foreground">
                            {taken} of {table.seats}
                          </span>
                        </div>
                        <div aria-hidden="true" className="mt-3 flex gap-1.5">
                          {Array.from({ length: table.seats }, (_, seat) => (
                            <span
                              key={seat}
                              className={`size-3 rounded-full ${seat < taken ? "bg-gold" : "bg-border"}`}
                            />
                          ))}
                        </div>
                        <ul className="mt-3 space-y-1 text-sm">
                          {here.map((order) => (
                            <li key={order.ref} className="flex items-center justify-between gap-2">
                              <span className="min-w-0">
                                {order.name}
                                {order.qty > 1 ? ` × ${order.qty}` : ""}
                                {order.ticket === NOMINEE_PASS ? " (nominee)" : ""}
                              </span>
                              <button
                                type="button"
                                aria-label={`Move ${order.name} off table ${table.id}`}
                                onClick={() => {
                                  const next = { ...seating };
                                  delete next[order.ref];
                                  saveSeating(next, `Took ${order.name} off table ${table.id}`);
                                }}
                                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-cream"
                              >
                                <X aria-hidden="true" className="size-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                        {party ? (
                          <button
                            type="button"
                            disabled={!fits}
                            onClick={() => {
                              saveSeating(
                                { ...seating, [party.ref]: table.id },
                                `Put ${party.name} at table ${table.id}`,
                              );
                              setChosen("");
                            }}
                            className="btn btn-gold mt-auto w-full cursor-pointer disabled:bg-cream disabled:text-muted-foreground"
                          >
                            {fits ? "Seat here" : "Not enough seats"}
                          </button>
                        ) : null}
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Promos() {
  const { promos, orders } = useStore();
  const [draft, setDraft] = useState({ code: "", percent: "10", minQty: "1", limit: "50" });
  const [error, setError] = useState("");
  const set = (key: keyof typeof draft) => (value: string) => {
    setDraft({ ...draft, [key]: value });
    setError("");
  };
  const field = (key: keyof typeof draft, label: string, hint?: string) => (
    <Field label={label} {...(hint ? { hint } : {})}>
      {(props) => (
        <input
          {...props}
          inputMode={key === "code" ? "text" : "numeric"}
          value={draft[key]}
          onChange={(change) =>
            set(key)(
              key === "code"
                ? change.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                : change.target.value.replace(/\D/g, ""),
            )
          }
          className={inputClass}
        />
      )}
    </Field>
  );
  return (
    <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Table head={["Code", "Discount", "Tickets needed", "Used", "Status", ""]}>
        {promos.map((promo) => {
          const used = orders.filter(
            (order) => order.promo === promo.code && !order.refunded,
          ).length;
          return (
            <tr key={promo.code} className="tabular-nums">
              <td className="font-display font-bold">{promo.code}</td>
              <td>{promo.percent}% off</td>
              <td>{promo.minQty === 1 ? "Any number" : `${promo.minQty} or more`}</td>
              <td>
                {used} of {promo.limit}
              </td>
              <td>
                <Tag tone={promo.active ? "green" : "plain"}>{promo.active ? "On" : "Off"}</Tag>
              </td>
              <td className="md:text-right">
                <button
                  type="button"
                  onClick={() => savePromo({ ...promo, active: !promo.active })}
                  className="btn btn-line cursor-pointer bg-white"
                >
                  {promo.active ? "Turn off" : "Turn on"}
                  <span className="sr-only"> {promo.code}</span>
                </button>
              </td>
            </tr>
          );
        })}
      </Table>
      <Panel title="New promo code" note="Guests enter it when they pay for tickets.">
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            const [percent, minQty, limit] = [draft.percent, draft.minQty, draft.limit].map(Number);
            if (draft.code.length < 3) return setError("Use at least 3 letters or numbers.");
            if (promos.some((promo) => promo.code === draft.code))
              return setError("That code already exists.");
            if (!percent || percent > 90) return setError("Choose a discount from 1% to 90%.");
            if (!minQty || minQty > 10) return setError("Tickets needed must be from 1 to 10.");
            if (!limit) return setError("Set how many times the code can be used.");
            savePromo({ code: draft.code, percent, minQty, limit, active: true });
            setDraft({ code: "", percent: "10", minQty: "1", limit: "50" });
          }}
        >
          {field("code", "Code", "For example, GROUP15")}
          {field("percent", "Discount, %")}
          {field("minQty", "Tickets needed", "Set 5 or more for a group rate.")}
          {field("limit", "Times it can be used")}
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <button type="submit" className="btn btn-gold cursor-pointer">
            <Check aria-hidden="true" className="size-4" /> Create code
          </button>
        </form>
      </Panel>
    </div>
  );
}
