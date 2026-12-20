import { useMemo, useState, type ReactNode } from "react";
import {
  Armchair,
  BadgePercent,
  Banknote,
  ChartColumn,
  ClipboardCheck,
  CreditCard,
  Download,
  Inbox,
  LayoutDashboard,
  Handshake,
  Mail,
  Megaphone,
  ShieldAlert,
  Settings as SettingsIcon,
  Ticket,
  Trophy,
  UsersRound,
  Vote as VoteIcon,
} from "lucide-react";

import { Link } from "@tanstack/react-router";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { capacity, dailyVotes, VOTE_PRICE, votesByMarket } from "../demo";
import { nomineeById, nominees } from "../nominees";
import { findFlags, roles } from "../operations";
import { Flag, Portrait } from "../components";
import { categories, categoryTitle, countryNames, stages, tickets, type Stage } from "../site";
import {
  actAs,
  dailyTotals,
  liveOrders,
  money,
  refundOrder,
  resetDemo,
  saveSettings,
  setNominationStatus,
  setSignedIn,
  soldOrders,
  tally,
  toggleCheckIn,
  useHydrated,
  useStore,
  when,
  type NominationStatus,
} from "../store";
import {
  BarList,
  DashBanner,
  DashShell,
  Field,
  inputClass,
  Kpi,
  SignIn,
  Table,
  Tag,
  TrendChart,
  type DashItem,
} from "../ui";
import { Judging, VoteChecks, Winners } from "./admin-judging";
import { Promos, Seating, Sponsors } from "./admin-event";
import { Announcements, Reports, Team } from "./admin-team";
import { Conversation } from "./portal-inbox";

const tone = { New: "gold", "Needs info": "plain", Approved: "green", Declined: "red" } as const;
const statuses: NominationStatus[] = ["New", "Needs info", "Approved", "Declined"];

function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  // A leading apostrophe stops spreadsheets running a cell that starts like a formula.
  const cell = (value: unknown) =>
    `"${String(value ?? "")
      .replace(/^[=+\-@\t\r]/, "'$&")
      .replaceAll('"', '""')}"`;
  const keys = Object.keys(rows[0] ?? {});
  const csv = [
    keys.join(","),
    ...rows.map((row) => keys.map((key) => cell(row[key])).join(",")),
  ].join("\n");
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  anchor.download = `${name}.csv`;
  anchor.click();
}

function ExportButton({ name, rows }: { name: string; rows: Record<string, unknown>[] }) {
  return (
    <button
      type="button"
      disabled={!rows.length}
      onClick={() => downloadCsv(name, rows)}
      className="btn btn-line cursor-pointer bg-white disabled:opacity-40"
    >
      <Download aria-hidden="true" className="size-4" /> Export CSV
    </button>
  );
}

function Nominations() {
  const { nominations } = useStore();
  const [filter, setFilter] = useState<NominationStatus | "All">("All");
  const [open, setOpen] = useState("");
  const shown = nominations.filter((item) => filter === "All" || item.status === filter);
  const active = nominations.find((item) => item.ref === open);
  return (
    <>
      <div role="group" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
        {(["All", ...statuses] as const).map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
            className={`cursor-pointer rounded-sm px-4 py-2 font-medium ${filter === status ? "bg-ink text-white" : "border border-border bg-white hover:border-ink"}`}
          >
            {status}{" "}
            <span className="tabular-nums opacity-70">
              {status === "All"
                ? nominations.length
                : nominations.filter((item) => item.status === status).length}
            </span>
          </button>
        ))}
      </div>
      <Table
        head={["Founder", "Category", "Country", "Received", "Status", ""]}
        empty={!shown.length}
      >
        {shown.map((item) => (
          <tr key={item.ref}>
            <td>
              <span className="block font-semibold">{item.founder}</span>
              <span className="text-sm text-muted-foreground">{item.company}</span>
            </td>
            <td>{categoryTitle(item.category)}</td>
            <td>
              <span className="flex items-center gap-2">
                <Flag code={item.country} /> {countryNames[item.country]}
              </span>
            </td>
            <td className="whitespace-nowrap">{when(item.at)}</td>
            <td>
              <Tag tone={tone[item.status]}>{item.status}</Tag>
            </td>
            <td className="text-right">
              <button
                type="button"
                onClick={() => setOpen(item.ref)}
                className="cursor-pointer font-semibold underline underline-offset-4"
              >
                Review<span className="sr-only"> {item.founder}</span>
              </button>
            </td>
          </tr>
        ))}
      </Table>
      <Sheet open={!!active} onOpenChange={(next) => !next && setOpen("")}>
        <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-5 sm:max-w-lg sm:p-7">
          {active ? (
            <>
              <SheetTitle className="font-display text-2xl font-extrabold tracking-tight">
                {active.founder}
              </SheetTitle>
              <SheetDescription className="text-base">
                {active.company}, {active.ref}
              </SheetDescription>
              <div className="mt-3">
                <Tag tone={tone[active.status]}>{active.status}</Tag>
              </div>
              <dl className="mt-6 divide-y divide-border border-y border-border">
                {[
                  ["Category", categoryTitle(active.category)],
                  ["Country", countryNames[active.country] ?? active.country],
                  ["Email", active.email],
                  ["Phone", active.phone || "Not given"],
                  ["Website", active.website || "Not given"],
                  ["Nominated by", active.nominator || "Self-nominated"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[6.5rem_minmax(0,1fr)] py-3 sm:grid-cols-[8rem_minmax(0,1fr)]"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-6 text-base">Their story</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{active.story}</p>
              <div className="mt-auto grid gap-2 pt-8 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setNominationStatus(active.ref, "Approved")}
                  className="btn btn-gold cursor-pointer px-3"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setNominationStatus(active.ref, "Needs info")}
                  className="btn btn-line cursor-pointer px-3"
                >
                  Ask for info
                </button>
                <button
                  type="button"
                  onClick={() => setNominationStatus(active.ref, "Declined")}
                  className="btn btn-line cursor-pointer px-3 text-destructive!"
                >
                  Decline
                </button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}

function Nominees() {
  const { ballots } = useStore();
  const votes = useMemo(() => tally(ballots), [ballots]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const text = query.toLowerCase();
  const found = nominees.filter((item) =>
    `${item.name} ${item.company} ${categoryTitle(item.category)} ${countryNames[item.country]}`
      .toLowerCase()
      .includes(text),
  );
  const pages = Math.max(1, Math.ceil(found.length / 15));
  return (
    <>
      <input
        type="search"
        aria-label="Search nominees"
        placeholder="Search by name, company, category or country"
        value={query}
        onChange={(change) => {
          setQuery(change.target.value);
          setPage(0);
        }}
        className={`${inputClass} mb-5 max-w-lg`}
      />
      <Table
        head={["Nominee", "Category", "Stage", "Country", "Votes", "Posters"]}
        empty={!found.length}
      >
        {found.slice(page * 15, page * 15 + 15).map((item) => (
          <tr key={item.id}>
            <td>
              <span className="flex items-center gap-3">
                <Portrait nominee={item} className="h-12 w-10 shrink-0 text-sm" />
                <span>
                  <span className="block font-semibold">{item.name}</span>
                  <span className="text-sm text-muted-foreground">{item.company}</span>
                </span>
              </span>
            </td>
            <td>{categoryTitle(item.category)}</td>
            <td>{item.stage}</td>
            <td>
              <span className="flex items-center gap-2">
                <Flag code={item.country} /> {countryNames[item.country]}
              </span>
            </td>
            <td className="font-semibold tabular-nums">
              {(votes.get(item.id) ?? 0).toLocaleString("en")}
            </td>
            <td>
              <Link
                to="/posters/$id"
                params={{ id: item.id }}
                aria-label={`Posters for ${item.name}`}
                className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                Posters
              </Link>
            </td>
          </tr>
        ))}
      </Table>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted-foreground tabular-nums">
          {found.length} nominees, page {page + 1} of {pages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!page}
            onClick={() => setPage(page - 1)}
            className="btn btn-line cursor-pointer bg-white disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page + 1 >= pages}
            onClick={() => setPage(page + 1)}
            className="btn btn-line cursor-pointer bg-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}

function Votes() {
  const { ballots } = useStore();
  const [category, setCategory] = useState("young-entrepreneur");
  const [stage, setStage] = useState<Stage>("Rising");
  const votes = useMemo(() => tally(ballots), [ballots]);
  const of = (id: string) => votes.get(id) ?? 0;
  const board = nominees
    .filter((item) => item.category === category && item.stage === stage)
    .sort((a, b) => of(b.id) - of(a.id));
  const sum = Math.max(
    1,
    board.reduce((all, item) => all + of(item.id), 0),
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
        <Field label="Category">
          {(props) => (
            <select
              {...props}
              value={category}
              onChange={(change) => setCategory(change.target.value)}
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
        <Field label="Stage">
          {(props) => (
            <select
              {...props}
              value={stage}
              onChange={(change) => setStage(change.target.value as Stage)}
              className={inputClass}
            >
              {stages.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <Table head={["Nominee", "Place", "Country", "Votes", "Share of category"]}>
        {board.slice(0, 10).map((item, index) => (
          <tr key={item.id} className="tabular-nums">
            <td>
              <span className="block font-semibold">{item.name}</span>
              <span className="text-sm text-muted-foreground">{item.company}</span>
            </td>
            <td>{index === 0 ? <Tag tone="gold">Leading</Tag> : index + 1}</td>
            <td>
              <span className="flex items-center gap-2">
                <Flag code={item.country} /> {countryNames[item.country]}
              </span>
            </td>
            <td className="font-semibold">{of(item.id).toLocaleString("en")}</td>
            <td>{Math.round((of(item.id) / sum) * 100)}%</td>
          </tr>
        ))}
      </Table>
      <BarList
        title="Votes by country of voter"
        rows={votesByMarket([...votes.values()].reduce((all, value) => all + value, 0))}
      />
    </div>
  );
}

const ballotTone = {
  Paid: "green",
  Pending: "gold",
  Failed: "red",
  Voided: "red",
  Refunded: "plain",
} as const;

function Payments() {
  const { ballots, orders } = useStore();
  const [kind, setKind] = useState("All");
  const all = [
    ...ballots.map((item) => ({
      ref: item.ref,
      what: `${item.votes} votes`,
      detail: nomineeById.get(item.nomineeId)?.name ?? "",
      method: item.method,
      amount: item.amount,
      status: item.status,
      at: item.at,
      kind: "Votes",
    })),
    ...orders
      .filter((item) => item.method !== "Invitation")
      .map((item) => ({
        ref: item.ref,
        what: `${item.qty} × ${item.ticket}`,
        detail: item.name,
        method: item.method,
        amount: item.total,
        status: item.refunded ? ("Refunded" as const) : ("Paid" as const),
        at: item.at,
        kind: "Tickets",
      })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const paid = all.filter((item) => item.status === "Paid");
  const methods = ["M-Pesa", "Airtel Money", "Card"].map((method) => ({
    label: method,
    value: paid
      .filter((item) => item.method === method)
      .reduce((sum, item) => sum + item.amount, 0),
  }));
  const shown = all.filter((item) => kind === "All" || item.kind === kind).slice(0, 30);
  return (
    <div className="space-y-6">
      <BarList title="Recent payments by method" note="KES, paid only" rows={methods} />
      <div role="group" aria-label="Filter payments" className="flex flex-wrap gap-2">
        {["All", "Votes", "Tickets"].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={kind === name}
            onClick={() => setKind(name)}
            className={`min-h-11 cursor-pointer rounded-sm px-4 font-medium ${kind === name ? "bg-ink text-white" : "border border-border bg-white hover:border-ink"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <Table head={["Payment", "For", "Paid with", "Amount", "Status", "Date", ""]}>
        {shown.map((item) => (
          <tr key={item.ref} className="tabular-nums">
            <td className="font-semibold">{item.ref}</td>
            <td>
              <span className="block">{item.what}</span>
              <span className="text-sm text-muted-foreground">{item.detail}</span>
            </td>
            <td>{item.method}</td>
            <td className="whitespace-nowrap">{money(item.amount)}</td>
            <td>
              <Tag tone={ballotTone[item.status]}>{item.status}</Tag>
            </td>
            <td className="whitespace-nowrap">{when(item.at)}</td>
            <td className="md:text-right">
              {item.kind === "Tickets" && item.status === "Paid" ? (
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Refund ${money(item.amount)} to ${item.detail}? Their ticket stops working.`,
                      )
                    )
                      refundOrder(item.ref);
                  }}
                  className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
                >
                  Refund<span className="sr-only"> {item.ref}</span>
                </button>
              ) : null}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

function DoorCheck() {
  const { orders } = useStore();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="rounded-xl bg-ink p-5 text-white sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const ref = value.trim().toUpperCase();
        const order = orders.find((item) => item.ref === ref);
        if (!order) setResult({ ok: false, text: "No ticket has that reference." });
        else if (order.refunded)
          setResult({ ok: false, text: `${order.name}'s ticket was refunded.` });
        else if (order.checkedIn)
          setResult({ ok: false, text: `${order.name} is already checked in.` });
        else {
          toggleCheckIn(ref);
          setResult({
            ok: true,
            text: `Welcome ${order.name}. ${order.ticket}, admit ${order.qty}.`,
          });
          setValue("");
        }
      }}
    >
      <Field label="Check in at the door">
        {(props) => (
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              {...props}
              value={value}
              placeholder="Scan or type a reference, like T26-ABC123"
              onChange={(change) => setValue(change.target.value)}
              className={inputClass}
            />
            <button type="submit" className="btn btn-gold shrink-0 cursor-pointer">
              Check in
            </button>
          </div>
        )}
      </Field>
      <p role="status" className={`min-h-6 pt-3 ${result?.ok ? "font-semibold text-gold" : ""}`}>
        {result?.text}
      </p>
    </form>
  );
}

function Tickets() {
  const store = useStore();
  const orders = liveOrders(store.orders);
  const sold = soldOrders(store.orders);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(15);
  const guests = orders.reduce((sum, order) => sum + order.qty, 0);
  const arrived = orders
    .filter((order) => order.checkedIn)
    .reduce((sum, order) => sum + order.qty, 0);
  const found = orders.filter((order) =>
    `${order.name} ${order.ref} ${order.ticket}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi
          label="Tickets sold"
          value={String(sold.reduce((sum, order) => sum + order.qty, 0))}
          note={`${sold.length} orders`}
          Icon={Ticket}
        />
        <Kpi label="Checked in" value={`${arrived} of ${guests}`} />
        <Kpi
          label="Ticket sales"
          value={money(sold.reduce((sum, order) => sum + order.total, 0))}
        />
      </div>
      <DoorCheck />
      <input
        type="search"
        aria-label="Search guests"
        placeholder="Search by guest, reference or ticket"
        value={query}
        onChange={(change) => setQuery(change.target.value)}
        className={`${inputClass} max-w-lg`}
      />
      <Table
        head={["Guest", "Ticket", "Qty", "Paid with", "Amount", "Check-in"]}
        empty={!found.length}
      >
        {found.slice(0, limit).map((order) => (
          <tr key={order.ref} className="tabular-nums">
            <td>
              <span className="block font-semibold">{order.name}</span>
              <span className="text-sm text-muted-foreground">
                {order.ref}
                {order.note ? `, ${order.note}` : ""}
              </span>
            </td>
            <td>{order.ticket}</td>
            <td>{order.qty}</td>
            <td>{order.method}</td>
            <td className="whitespace-nowrap">
              {order.total ? money(order.total) : "Complimentary"}
            </td>
            <td>
              <button
                type="button"
                aria-pressed={order.checkedIn}
                onClick={() => toggleCheckIn(order.ref)}
                className={`min-h-10 cursor-pointer whitespace-nowrap rounded-sm px-3 font-semibold ${order.checkedIn ? "bg-ink text-white" : "border border-input hover:border-ink"}`}
              >
                {order.checkedIn ? "Checked in" : "Check in"}
              </button>
            </td>
          </tr>
        ))}
      </Table>
      {found.length > limit ? (
        <button
          type="button"
          onClick={() => setLimit(limit + 30)}
          className="btn btn-line cursor-pointer bg-white"
        >
          Show more guests
        </button>
      ) : null}
    </div>
  );
}

function Messages() {
  const { messages, profile } = useStore();
  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <section>
        <h2 className="mb-4 text-lg">Nominee support: {profile.name}</h2>
        <Conversation me="team" them={profile.name} />
      </section>
      <section>
        <h2 className="mb-4 text-lg">From the contact form</h2>
        <ul className="space-y-4">
          {messages.map((message) => (
            <li key={message.at + message.email} className="dash-card p-5">
              <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <strong>{message.name}</strong>
                <Tag>{message.topic}</Tag>
              </p>
              <p className="break-words text-sm text-muted-foreground">
                {message.email}, {when(message.at)}
              </p>
              <p className="mt-3 leading-relaxed">{message.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-4">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`flex h-11 w-20 shrink-0 cursor-pointer items-center justify-center rounded-sm font-semibold ${on ? "bg-gold text-ink" : "border border-input text-muted-foreground"}`}
      >
        {on ? "Open" : "Closed"}
      </button>
    </div>
  );
}

function SettingsView() {
  const { settings, orders } = useStore();
  const sold = (name: string) =>
    liveOrders(orders)
      .filter((order) => order.ticket === name)
      .reduce((sum, order) => sum + order.qty, 0);
  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <section className="dash-card p-5 sm:p-7">
        <h2 className="text-lg">Programme</h2>
        <div className="mt-2 divide-y divide-border">
          <Toggle
            label="Public voting"
            hint="Shows or hides the ballot on the website."
            on={settings.voting}
            onChange={(voting) => saveSettings({ voting })}
          />
          <Toggle
            label="Nominations"
            hint="Accepts entries for Tuzo Awards 2027."
            on={settings.nominations}
            onChange={(nominations) => saveSettings({ nominations })}
          />
        </div>
        <div className="mt-4 border-t-2 border-ink pt-5">
          <h3 className="text-base">Reset the demo</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Puts back the sample data before the next presentation.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset all demo data in this browser?")) resetDemo();
            }}
            className="btn btn-line mt-4 cursor-pointer"
          >
            Reset demo data
          </button>
        </div>
      </section>
      <section className="dash-card p-5 sm:p-7">
        <h2 className="text-lg">Ticket sales</h2>
        <div className="mt-2 divide-y divide-border">
          {tickets.map((ticket) => (
            <Toggle
              key={ticket.name}
              label={ticket.name}
              hint={`${ticket.price}, ${sold(ticket.name)} of ${capacity[ticket.name]} sold`}
              on={!!settings.sales[ticket.name]}
              onChange={(on) => saveSettings({ sales: { ...settings.sales, [ticket.name]: on } })}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function Overview() {
  const store = useStore();
  const { ballots, nominations, clearedFlags, team, actingAs } = store;
  const orders = soldOrders(store.orders);
  const alerts = useMemo(
    () => findFlags(ballots, clearedFlags).filter((flag) => flag.state === "To check").length,
    [ballots, clearedFlags],
  );
  const me = team.find((member) => member.id === actingAs);
  const can = (view: string) => {
    const views = me ? roles[me.role].views : "all";
    return views === "all" || views.includes(view);
  };
  const votes = useMemo(() => tally(ballots), [ballots]);
  const total = [...votes.values()].reduce((sum, value) => sum + value, 0);
  const daily = dailyTotals(dailyVotes, ballots);
  const sales = orders.reduce((sum, order) => sum + order.total, 0);
  const waiting = nominations.filter((item) => item.status === "New").length;
  const byCategory = categories
    .map((category) => ({
      label: category.title,
      value: nominees
        .filter((item) => item.category === category.slug)
        .reduce((sum, item) => sum + (votes.get(item.id) ?? 0), 0),
    }))
    .sort((a, b) => b.value - a.value);
  const activity = [
    ...ballots
      .filter((item) => item.status === "Paid")
      .slice(0, 12)
      .map((item) => ({
        at: item.at,
        text: `${item.votes} ${item.votes === 1 ? "vote" : "votes"} for ${nomineeById.get(item.nomineeId)?.name}`,
        value: money(item.amount),
      })),
    ...orders.slice(0, 5).map((item) => ({
      at: item.at,
      text: `${item.name} bought ${item.qty} × ${item.ticket}`,
      value: money(item.total),
    })),
    ...nominations
      .slice(0, 4)
      .map((item) => ({ at: item.at, text: `${item.founder} nominated`, value: item.status })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5);
  return (
    <div className="space-y-5 sm:space-y-6">
      <DashBanner
        title="What needs the team today"
        text="Voting closes on 6 December and the ceremony is on 12 December."
      >
        {can("nominations") ? (
          <Link to="/admin" search={{ view: "nominations" }} className="btn btn-gold">
            Review {waiting} {waiting === 1 ? "nomination" : "nominations"}
          </Link>
        ) : null}
        {can("checks") && alerts ? (
          <Link to="/admin" search={{ view: "checks" }} className="btn btn-line-light">
            Check {alerts} vote {alerts === 1 ? "alert" : "alerts"}
          </Link>
        ) : null}
        {can("judging") ? (
          <Link to="/admin" search={{ view: "judging" }} className="btn btn-line-light">
            Score nominees
          </Link>
        ) : (
          <Link to="/admin" search={{ view: "sponsors" }} className="btn btn-gold">
            See sponsors
          </Link>
        )}
      </DashBanner>
      <div className="grid grid-cols-1 gap-3 min-[22rem]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Kpi
          label="Votes cast"
          Icon={VoteIcon}
          value={total.toLocaleString("en")}
          note={`Across ${nominees.length} nominees`}
        />
        <Kpi
          label="Voting revenue"
          Icon={Banknote}
          value={`KES ${((total * VOTE_PRICE) / 1e6).toFixed(2)}M`}
          note={`At KES ${VOTE_PRICE} a vote`}
        />
        <Kpi
          label="Ticket sales"
          value={money(sales)}
          Icon={Ticket}
          note={`${orders.reduce((sum, order) => sum + order.qty, 0)} tickets`}
        />
        <Kpi
          label="To review"
          Icon={Inbox}
          value={String(waiting)}
          note={`Of ${nominations.length} nominations`}
        />
      </div>
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <TrendChart title="Votes a day" note="Last four weeks" unit="votes" rows={daily} />
        <section className="dash-card p-5 sm:p-6">
          <h2 className="text-base">Latest activity</h2>
          <ul className="mt-2 divide-y divide-border">
            {activity.map((item) => (
              <li key={item.at + item.text} className="flex justify-between gap-4 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block font-medium">{item.text}</span>
                  <span className="text-muted-foreground">{when(item.at)}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{item.value}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-2">
        <BarList title="Votes by category" rows={byCategory} />
        <BarList title="Votes by country of voter" rows={votesByMarket(total)} />
      </div>
    </div>
  );
}

const leads: Record<string, string> = {
  overview: "Tuzo Awards Night 2026 at a glance.",
  nominations: "Entries for Tuzo Awards 2027.",
  nominees: "Everyone standing in 2026. Vote counts are for the team only.",
  judging: "Assign judges, score nominees and set how the final score is made.",
  winners: "Decide each award in private, then publish on the night.",
  votes: "Who is leading in every award.",
  checks: "Unusual voting, for a person to look at.",
  tickets: "Guests, sales and check-in at the door.",
  seating: "Give every guest and nominee a table.",
  sponsors: "Packages, payments and what each sponsor was promised.",
  payments: "Votes and tickets, newest first.",
  promos: "Group rates and early-bird discounts.",
  announcements: "Reach nominees, voters and guests in one go.",
  messages: "Questions from nominees and the public.",
  reports: "A one-page summary to share with sponsors.",
  team: "Who can do what, and what they did.",
  settings: "Open and close voting, nominations and sales.",
};

export function AdminPage({ view }: { view: string }) {
  const store = useStore();
  const { nominations, orders, ballots, messages, signedIn, team, actingAs } = store;
  const ready = useHydrated();
  const alerts = useMemo(
    () => findFlags(ballots, store.clearedFlags).filter((flag) => flag.state === "To check").length,
    [ballots, store.clearedFlags],
  );
  if (!ready) return <div className="min-h-svh bg-ink" />;
  if (!signedIn.admin)
    return (
      <SignIn
        title="Admin"
        heading="The whole programme, on one screen."
        email="admin@tuzo.example"
        onOpen={() => setSignedIn("admin", true)}
      >
        Nominations, judging, tickets and payments for the Tuzo team.
      </SignIn>
    );
  const me = team.find((member) => member.id === actingAs) ?? team[0];
  const allowed = me ? roles[me.role].views : "all";
  const waiting = nominations.filter((item) => item.status === "New").length;
  const groups: [string, DashItem[]][] = [
    ["", [{ view: "overview", label: "Overview", icon: <LayoutDashboard aria-hidden="true" /> }]],
    [
      "Awards",
      [
        {
          view: "nominations",
          label: "Nominations",
          icon: <Inbox aria-hidden="true" />,
          badge: waiting,
        },
        { view: "nominees", label: "Nominees", icon: <UsersRound aria-hidden="true" /> },
        { view: "votes", label: "Voting", icon: <VoteIcon aria-hidden="true" /> },
        {
          view: "checks",
          label: "Vote checks",
          icon: <ShieldAlert aria-hidden="true" />,
          badge: alerts,
        },
        { view: "judging", label: "Judging", icon: <ClipboardCheck aria-hidden="true" /> },
        { view: "winners", label: "Winners", icon: <Trophy aria-hidden="true" /> },
      ],
    ],
    [
      "Event",
      [
        { view: "tickets", label: "Tickets", icon: <Ticket aria-hidden="true" /> },
        { view: "seating", label: "Seating plan", icon: <Armchair aria-hidden="true" /> },
        { view: "sponsors", label: "Sponsors", icon: <Handshake aria-hidden="true" /> },
      ],
    ],
    [
      "Money",
      [
        { view: "payments", label: "Payments", icon: <CreditCard aria-hidden="true" /> },
        { view: "promos", label: "Promo codes", icon: <BadgePercent aria-hidden="true" /> },
        { view: "reports", label: "Reports", icon: <ChartColumn aria-hidden="true" /> },
      ],
    ],
    [
      "Messages",
      [
        { view: "announcements", label: "Announcements", icon: <Megaphone aria-hidden="true" /> },
        {
          view: "messages",
          label: "Messages",
          icon: <Mail aria-hidden="true" />,
          badge: store.support.at(-1)?.from === "nominee" ? 1 : 0,
        },
      ],
    ],
    [
      "Manage",
      [
        { view: "team", label: "Team and activity", icon: <UsersRound aria-hidden="true" /> },
        { view: "settings", label: "Settings", icon: <SettingsIcon aria-hidden="true" /> },
      ],
    ],
  ];
  // Each heading sits on the first page this person is allowed to open in that group.
  const items = groups.flatMap(([group, list]) =>
    list
      .filter((item) => allowed === "all" || allowed.includes(item.view))
      .map((item, index) => (group && !index ? { ...item, group } : item)),
  );
  const current = items.find((item) => item.view === view) ?? items[0];
  const page = current?.view ?? "overview";
  const exports: Record<string, Record<string, unknown>[]> = {
    nominations,
    nominees,
    votes: ballots,
    tickets: orders,
    messages,
  };
  const rows = exports[page];
  const pages: Record<string, () => ReactNode> = {
    overview: () => <Overview />,
    nominations: () => <Nominations />,
    nominees: () => <Nominees />,
    votes: () => <Votes />,
    checks: () => <VoteChecks />,
    judging: () => <Judging />,
    winners: () => <Winners />,
    tickets: () => <Tickets />,
    seating: () => <Seating />,
    sponsors: () => <Sponsors />,
    payments: () => <Payments />,
    promos: () => <Promos />,
    reports: () => <Reports />,
    announcements: () => <Announcements />,
    messages: () => <Messages />,
    team: () => <Team />,
    settings: () => <SettingsView />,
  };
  return (
    <DashShell
      to="/admin"
      name="Admin"
      user={me?.name ?? "Admin"}
      role={me?.role ?? "Owner"}
      items={items}
      tabs={{
        overview: "Overview",
        nominations: "Nominations",
        votes: "Voting",
        tickets: "Tickets",
      }}
      view={page}
      title={current?.label ?? "Admin"}
      lead={leads[page] ?? ""}
      actions={rows ? <ExportButton name={`tuzo-${page}`} rows={rows} /> : null}
      onSignOut={() => {
        actAs("m1");
        setSignedIn("admin", false);
      }}
    >
      {me && me.id !== "m1" ? (
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gold px-5 py-3">
          <p className="font-medium">
            You're seeing the dashboard as {me.name}, {me.role}.
          </p>
          <button type="button" onClick={() => actAs("m1")} className="btn btn-ink cursor-pointer">
            Back to my view
          </button>
        </div>
      ) : null}
      {pages[page]?.()}
    </DashShell>
  );
}
