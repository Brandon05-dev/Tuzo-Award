import { useMemo, useState } from "react";
import { Check, Mail, MessageCircle, Plus, Printer, Send, Smartphone } from "lucide-react";

import { nominees } from "../nominees";
import { roles, templates } from "../operations";
import { categories, countryNames, event } from "../site";
import {
  actAs,
  liveOrders,
  makeRef,
  money,
  removeMember,
  saveMember,
  sendAnnouncement,
  soldOrders,
  tally,
  useStore,
  when,
  type Audience,
  type Role,
} from "../store";
import { BarList, Choice, Field, Initials, inputClass, Kpi, Panel, Table, Tag } from "../ui";

const audiences: Audience[] = ["All nominees", "Voters", "Ticket holders"];
const channels = [
  { name: "Email", Icon: Mail },
  { name: "SMS", Icon: Smartphone },
  { name: "WhatsApp", Icon: MessageCircle },
];
const roleNames = Object.keys(roles) as Role[];

export function Announcements() {
  const { announcements, ballots, orders } = useStore();
  const [audience, setAudience] = useState<Audience>("All nominees");
  const [via, setVia] = useState(["Email"]);
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("Hello {name},\n\n");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const reach: Record<Audience, number> = {
    "All nominees": nominees.length,
    Voters: new Set(ballots.filter((ballot) => ballot.status === "Paid").map((b) => b.voter)).size,
    "Ticket holders": liveOrders(orders).length,
  };
  const preview = text.replaceAll("{name}", "Amani");
  const sms = Math.ceil(preview.length / 160);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="New announcement">
          <form
            className="grid gap-5"
            onSubmit={(submit) => {
              submit.preventDefault();
              setSent("");
              if (!via.length) return setError("Choose at least one way to send it.");
              if (!subject.trim()) return setError("Add a subject.");
              if (text.replaceAll("{name}", "").trim().length < 15)
                return setError("Write a message first.");
              setError("");
              if (
                !window.confirm(
                  `Send “${subject}” to ${reach[audience].toLocaleString("en")} people? In this demo, nothing really goes out.`,
                )
              )
                return;
              sendAnnouncement({ audience, channels: via, subject: subject.trim(), text });
              setSent(`Sent to ${reach[audience].toLocaleString("en")} people.`);
              setSubject("");
              setText("Hello {name},\n\n");
            }}
          >
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">Send to</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {audiences.map((name) => (
                  <Choice
                    key={name}
                    selected={audience === name}
                    onSelect={() => setAudience(name)}
                  >
                    <span className="block font-semibold">{name}</span>
                    <span className="text-sm tabular-nums">
                      {reach[name].toLocaleString("en")} people
                    </span>
                  </Choice>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">Send by</legend>
              <div className="grid grid-cols-3 gap-2">
                {channels.map(({ name, Icon }) => (
                  <Choice
                    key={name}
                    selected={via.includes(name)}
                    onSelect={() =>
                      setVia(
                        via.includes(name) ? via.filter((item) => item !== name) : [...via, name],
                      )
                    }
                    className="flex items-center justify-center gap-2 px-2 text-sm font-semibold"
                  >
                    <Icon aria-hidden="true" className="size-4 max-sm:hidden" /> {name}
                  </Choice>
                ))}
              </div>
            </fieldset>
            <Field label="Start from a template">
              {(props) => (
                <select
                  {...props}
                  value=""
                  onChange={(change) => {
                    const template = templates.find((item) => item.name === change.target.value);
                    if (!template) return;
                    setSubject(template.subject);
                    setText(template.text);
                    setError("");
                  }}
                  className={inputClass}
                >
                  <option value="">Choose a template</option>
                  {templates.map((template) => (
                    <option key={template.name}>{template.name}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Subject">
              {(props) => (
                <input
                  {...props}
                  value={subject}
                  onChange={(change) => setSubject(change.target.value)}
                  className={inputClass}
                />
              )}
            </Field>
            <Field
              label="Message"
              hint={
                via.includes("SMS")
                  ? `{name} becomes each person's first name. As a text, this is about ${sms} SMS each.`
                  : "{name} becomes each person's first name."
              }
            >
              {(props) => (
                <textarea
                  {...props}
                  rows={8}
                  value={text}
                  onChange={(change) => setText(change.target.value)}
                  className={`${inputClass} h-auto py-3 leading-relaxed`}
                />
              )}
            </Field>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-gold cursor-pointer">
                <Send aria-hidden="true" className="size-4" /> Send announcement
              </button>
              <p role="status" className="font-medium">
                {sent}
              </p>
            </div>
          </form>
        </Panel>
        <section className="rounded-xl bg-ink p-5 text-white sm:p-6 xl:sticky xl:top-6">
          <h2 className="text-lg">Preview</h2>
          <div className="mt-4 overflow-hidden rounded-lg bg-white text-ink">
            <div className="bg-gold p-4">
              <img
                src="/brand/logo-ink.png"
                alt="Tuzo Awards"
                width={334}
                height={160}
                className="h-9 w-auto"
              />
            </div>
            <div className="p-5">
              <p className="font-display text-lg font-bold">{subject || "Your subject"}</p>
              <p className="mt-3 whitespace-pre-line break-words leading-relaxed">{preview}</p>
            </div>
          </div>
        </section>
      </div>
      <h2 className="text-lg">Sent</h2>
      <Table head={["Subject", "To", "By", "Sent by", "Date"]} empty={!announcements.length}>
        {announcements.map((item) => (
          <tr key={item.id}>
            <td className="font-semibold">{item.subject}</td>
            <td>{item.audience}</td>
            <td>{item.channels.join(", ")}</td>
            <td>{item.by}</td>
            <td className="whitespace-nowrap">{when(item.at)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

export function Team() {
  const { team, log, actingAs } = useStore();
  const [draft, setDraft] = useState({ name: "", email: "", role: "Door team" as Role });
  const owners = team.filter((member) => member.role === "Owner").length;
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid items-start gap-5 sm:gap-6 2xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <Table head={["Person", "Role", ""]}>
          {team.map((member) => {
            const lastOwner = member.role === "Owner" && owners === 1;
            return (
              <tr key={member.id}>
                <td>
                  <span className="flex items-center gap-3">
                    <Initials name={member.name} gold={member.id === actingAs} />
                    <span className="min-w-0">
                      <span className="block font-semibold">{member.name}</span>
                      <span className="break-words text-sm text-muted-foreground">
                        {member.email}
                      </span>
                    </span>
                  </span>
                </td>
                <td>
                  <select
                    aria-label={`Role for ${member.name}`}
                    value={member.role}
                    disabled={lastOwner}
                    onChange={(change) =>
                      saveMember({ ...member, role: change.target.value as Role })
                    }
                    className={`${inputClass} min-w-44 disabled:opacity-60`}
                  >
                    {roleNames.map((role) => (
                      <option key={role}>{role}</option>
                    ))}
                  </select>
                </td>
                <td>
                  {member.id === actingAs ? (
                    <Tag tone="gold">You</Tag>
                  ) : (
                    <span className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => actAs(member.id)}
                        className="btn btn-line cursor-pointer bg-white"
                      >
                        View as<span className="sr-only"> {member.name}</span>
                      </button>
                      {lastOwner || member.id === "m1" ? null : (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove ${member.name} from the team?`))
                              removeMember(member);
                          }}
                          className="btn cursor-pointer px-3 text-destructive underline underline-offset-4"
                        >
                          Remove<span className="sr-only"> {member.name}</span>
                        </button>
                      )}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
        <div className="grid items-start gap-5 sm:gap-6 md:grid-cols-2 2xl:grid-cols-1">
          <Panel title="Add someone">
            <form
              className="grid gap-4"
              onSubmit={(submit) => {
                submit.preventDefault();
                saveMember({ ...draft, name: draft.name.trim(), id: makeRef("M") });
                setDraft({ name: "", email: "", role: "Door team" });
              }}
            >
              <Field label="Name">
                {(props) => (
                  <input
                    {...props}
                    required
                    pattern=".*\S.*"
                    value={draft.name}
                    onChange={(change) => setDraft({ ...draft, name: change.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Email">
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    required
                    value={draft.email}
                    onChange={(change) => setDraft({ ...draft, email: change.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Role">
                {(props) => (
                  <select
                    {...props}
                    value={draft.role}
                    onChange={(change) => setDraft({ ...draft, role: change.target.value as Role })}
                    className={inputClass}
                  >
                    {roleNames.map((role) => (
                      <option key={role}>{role}</option>
                    ))}
                  </select>
                )}
              </Field>
              <button type="submit" className="btn btn-gold cursor-pointer">
                <Plus aria-hidden="true" className="size-4" /> Add to team
              </button>
            </form>
          </Panel>
          <Panel title="What each role can open">
            <dl className="space-y-3">
              {roleNames.map((role) => (
                <div key={role}>
                  <dt className="font-semibold">{role}</dt>
                  <dd className="text-sm text-muted-foreground">{roles[role].text}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
      <Panel title="Activity log" note="Who changed what, and when.">
        <ol className="max-h-[28rem] divide-y divide-border overflow-y-auto">
          {log.map((entry, index) => (
            <li key={index} className="flex items-center gap-4 py-3">
              <Initials name={entry.by} />
              <span className="min-w-0">
                <span className="block font-medium">{entry.text}</span>
                <span className="text-sm text-muted-foreground">
                  {entry.by}, {when(entry.at)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

const countBy = (values: string[]) =>
  [
    ...values.reduce(
      (map, value) => map.set(value, (map.get(value) ?? 0) + 1),
      new Map<string, number>(),
    ),
  ]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

export function Reports() {
  const { ballots, orders, sponsors, published, winners } = useStore();
  const [sponsorId, setSponsorId] = useState("");
  const votes = useMemo(() => tally(ballots), [ballots]);
  const total = [...votes.values()].reduce((sum, value) => sum + value, 0);
  const guests = liveOrders(orders).reduce((sum, order) => sum + order.qty, 0);
  const sponsor = sponsors.find((item) => item.id === sponsorId);
  const decided = Object.keys(winners).length;
  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <Field label="Prepare for" className="w-full sm:w-72">
          {(props) => (
            <select
              {...props}
              value={sponsorId}
              onChange={(change) => setSponsorId(change.target.value)}
              className={inputClass}
            >
              <option value="">All sponsors</option>
              {sponsors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-gold cursor-pointer"
        >
          <Printer aria-hidden="true" className="size-4" /> Print or save as PDF
        </button>
      </div>
      <article className="report overflow-hidden dash-card">
        <div className="report-head flex flex-wrap items-center justify-between gap-5 bg-ink p-5 text-white sm:p-8">
          <div>
            <h2 className="text-2xl">{event.name}</h2>
            <p className="mt-1 text-white/75">
              Event summary, {event.date}, {event.venue}
            </p>
            {sponsor ? (
              <p className="mt-3 inline-block rounded-md bg-gold px-3 py-1 font-semibold text-ink">
                Prepared for {sponsor.name}
              </p>
            ) : null}
          </div>
          <img
            src="/brand/logo-gold.png"
            alt="Tuzo Awards"
            width={417}
            height={200}
            className="h-16 w-auto"
          />
        </div>
        <div className="space-y-5 p-5 sm:p-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Kpi label="Public votes" value={total.toLocaleString("en")} />
            <Kpi label="Nominees" value={nominees.length.toLocaleString("en")} />
            <Kpi
              label="Nominee countries"
              value={String(new Set(nominees.map((item) => item.country)).size)}
            />
            <Kpi label="Ceremony guests" value={String(guests)} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <BarList
              title="Nominees by country"
              rows={countBy(nominees.map((item) => countryNames[item.country] ?? ""))
                .filter((row) => row.label)
                .slice(0, 8)}
            />
            <BarList
              title="Guests by ticket"
              rows={[
                ...liveOrders(orders).reduce(
                  (map, order) => map.set(order.ticket, (map.get(order.ticket) ?? 0) + order.qty),
                  new Map<string, number>(),
                ),
              ]
                .map(([label, value]) => ({ label, value }))
                .sort((a, b) => b.value - a.value)}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <section>
              <h3 className="text-base">The programme</h3>
              <ul className="mt-2 space-y-1.5">
                {[
                  `${categories.length} award categories, each with two winners`,
                  published ? `${decided} winners announced` : "Winners announced at the ceremony",
                  `${money(soldOrders(orders).reduce((sum, order) => sum + order.total, 0))} in ticket sales`,
                ].map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-gold-deep" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-base">
                {sponsor ? `What ${sponsor.name} received` : "Our sponsors"}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {sponsor
                  ? sponsor.benefits.map((benefit) => (
                      <li key={benefit.label} className="flex justify-between gap-4">
                        {benefit.label}
                        <Tag tone={benefit.done ? "green" : "gold"}>
                          {benefit.done ? "Delivered" : "To come"}
                        </Tag>
                      </li>
                    ))
                  : sponsors.map((item) => (
                      <li key={item.id} className="flex justify-between gap-4">
                        {item.name}
                        <Tag tone="gold">{item.tier}</Tag>
                      </li>
                    ))}
              </ul>
            </section>
          </div>
          <p className="border-t border-border pt-4 text-sm text-muted-foreground">
            Sample figures, prepared for a demonstration.
          </p>
        </div>
      </article>
    </div>
  );
}
