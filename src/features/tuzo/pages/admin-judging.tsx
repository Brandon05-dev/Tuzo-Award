import { useMemo, useState } from "react";
import { Check, Eye, EyeOff, FileText, Plus, ShieldCheck, Trophy, Undo2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { demoNominee, nomineeById } from "../nominees";
import {
  awardKey,
  criteria,
  documentKinds,
  findFlags,
  ranking,
  scoreKey,
  scoreOf,
  type VoteFlag,
} from "../operations";
import { categories, stages, type Nominee, type Stage } from "../site";
import {
  makeRef,
  reviewFlag,
  saveJudge,
  saveScore,
  setJudgeShare,
  setPublished,
  setWinners,
  tally,
  useStore,
  when,
  type Judge,
  type Score,
} from "../store";
import { Field, Filters, Initials, inputClass, Kpi, Meter, Panel, Table, Tag } from "../ui";
import { fileSize } from "./portal-event";

const points = (value: number | null) => (value === null ? "Not yet" : value.toFixed(1));

function ScoreForm({
  judge,
  nominee,
  onDone,
}: {
  judge: Judge;
  nominee: Nominee;
  onDone: () => void;
}) {
  const { scores, documents } = useStore();
  const saved = scores[scoreKey(judge.id, nominee.id)];
  const [score, setScore] = useState<Score>(saved ?? { marks: criteria.map(() => 5), note: "" });
  const files = nominee.id === demoNominee.id ? documents : {};
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        saveScore(judge, nominee, score);
        onDone();
      }}
    >
      <SheetTitle className="pr-8 font-display text-2xl font-extrabold tracking-tight">
        {nominee.name}
      </SheetTitle>
      <SheetDescription className="text-base">
        {nominee.company}. Scored by {judge.name}.
      </SheetDescription>
      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-ink p-5 text-white">
        <span>Score out of 100</span>
        <output className="font-display text-3xl font-extrabold tabular-nums text-gold">
          {scoreOf(score.marks).toFixed(1)}
        </output>
      </div>
      <h3 className="mt-6 text-base">Documents</h3>
      <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
        {documentKinds
          .filter((kind) => kind.required)
          .map((kind) => {
            const file = files[kind.id];
            return (
              <li key={kind.id} className="flex items-center gap-3 p-3 text-sm">
                <FileText aria-hidden="true" className="size-5 shrink-0 text-gold-deep" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{kind.name}</span>
                  <span className="break-words text-muted-foreground">
                    {file ? `${file.file}, ${fileSize(file.size)}` : "Not uploaded"}
                  </span>
                </span>
                {file ? <Tag tone="green">Ready</Tag> : null}
              </li>
            );
          })}
      </ul>
      <h3 className="mt-6 text-base">Marks out of 10</h3>
      <div className="mt-3 space-y-4">
        {criteria.map((name, index) => (
          <label key={name} className="block">
            <span className="flex justify-between gap-4 text-sm font-medium">
              {name}
              <span className="font-bold tabular-nums">{score.marks[index]}</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={score.marks[index]}
              onChange={(change) =>
                setScore({
                  ...score,
                  marks: score.marks.map((mark, at) =>
                    at === index ? Number(change.target.value) : mark,
                  ),
                })
              }
              className="mt-1 h-8 w-full cursor-pointer accent-ink"
            />
          </label>
        ))}
      </div>
      <Field label="Notes for the panel" className="mt-5">
        {(props) => (
          <textarea
            {...props}
            rows={3}
            value={score.note}
            onChange={(change) => setScore({ ...score, note: change.target.value })}
            className={`${inputClass} h-auto py-3`}
          />
        )}
      </Field>
      <button type="submit" className="btn btn-gold mt-6 w-full cursor-pointer">
        Save score
      </button>
    </form>
  );
}

function JudgeForm({ judge, onDone }: { judge: Judge; onDone: () => void }) {
  const [draft, setDraft] = useState(judge);
  const fresh = !judge.name;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.name.trim()) return;
        saveJudge({ ...draft, name: draft.name.trim() });
        onDone();
      }}
    >
      <SheetTitle className="pr-8 font-display text-2xl font-extrabold tracking-tight">
        {fresh ? "Add a judge" : judge.name}
      </SheetTitle>
      <SheetDescription className="text-base">Choose the categories they score.</SheetDescription>
      {fresh ? (
        <div className="mt-6 grid gap-4">
          <Field label="Name">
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
          <Field label="Role">
            {(props) => (
              <input
                {...props}
                value={draft.role}
                placeholder="For example, Venture partner"
                onChange={(change) => setDraft({ ...draft, role: change.target.value })}
                className={inputClass}
              />
            )}
          </Field>
        </div>
      ) : null}
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">
          Categories, {draft.categories.length} of {categories.length}
        </legend>
        <div className="mt-2 divide-y divide-border rounded-lg border border-border">
          {categories.map((category) => {
            const on = draft.categories.includes(category.slug);
            return (
              <label
                key={category.slug}
                className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2 hover:bg-cream"
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setDraft({
                      ...draft,
                      categories: on
                        ? draft.categories.filter((slug) => slug !== category.slug)
                        : [...draft.categories, category.slug],
                    })
                  }
                  className="size-5 shrink-0 accent-ink"
                />
                {category.title}
              </label>
            );
          })}
        </div>
      </fieldset>
      <button type="submit" className="btn btn-gold mt-6 w-full cursor-pointer">
        {fresh ? "Add judge" : "Save categories"}
      </button>
    </form>
  );
}

export function Judging() {
  const { judges, scores, judgeShare, ballots } = useStore();
  const votes = useMemo(() => tally(ballots), [ballots]);
  const [judgeId, setJudgeId] = useState(judges[1]?.id ?? "");
  const [category, setCategory] = useState(demoNominee.category);
  const [stage, setStage] = useState<Stage>("Rising");
  const [open, setOpen] = useState<Nominee | null>(null);
  const [editing, setEditing] = useState<Judge | null>(null);

  const panel = judges.filter((item) => item.categories.includes(category));
  const judge = panel.find((item) => item.id === judgeId) ?? panel[0];
  const rows = ranking(category, stage, votes, scores, judgeShare);
  const done = judge ? rows.filter((row) => scores[scoreKey(judge.id, row.nominee.id)]).length : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel
          title="Judging panel"
          note="Sample judges. Each one scores only their own categories."
          actions={
            <button
              type="button"
              onClick={() =>
                setEditing({ id: makeRef("J"), name: "", role: "", categories: [category] })
              }
              className="btn btn-ink cursor-pointer"
            >
              <Plus aria-hidden="true" className="size-4" /> Add judge
            </button>
          }
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {judges.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-border p-3"
              >
                <Initials name={item.name} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-tight">{item.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {item.categories.length}{" "}
                    {item.categories.length === 1 ? "category" : "categories"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-4"
                >
                  Assign<span className="sr-only"> categories to {item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="How the final score is made"
          note="Set per awards programme. 60/40 is the sample split."
        >
          <div className="flex justify-between font-display font-bold tabular-nums">
            <span>Judges {judgeShare}%</span>
            <span>Public votes {100 - judgeShare}%</span>
          </div>
          <input
            type="range"
            aria-label="Judges' share of the final score"
            aria-valuetext={`Judges ${judgeShare}%, public votes ${100 - judgeShare}%`}
            min={0}
            max={100}
            step={5}
            value={judgeShare}
            onChange={(change) => setJudgeShare(Number(change.target.value))}
            className="mt-2 h-10 w-full cursor-pointer accent-ink"
          />
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            In each award, the nominee with most votes gets 100 vote points and the rest are in
            proportion.
          </p>
        </Panel>
      </div>

      <Panel
        title="Score an award"
        note="The five nominees with the most votes make the shortlist."
      >
        <div className="grid gap-4 md:grid-cols-3">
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
          <Field label="Scoring as">
            {(props) => (
              <select
                {...props}
                value={judge?.id ?? ""}
                disabled={!judge}
                onChange={(change) => setJudgeId(change.target.value)}
                className={inputClass}
              >
                {judge ? null : <option value="">No judge assigned</option>}
                {panel.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>
        {judge ? (
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">
              {judge.name} has scored {done} of {rows.length}
            </p>
            <Meter value={(done / Math.max(1, rows.length)) * 100} label="Nominees scored" />
          </div>
        ) : (
          <p className="mt-6 rounded-lg bg-cream p-4">
            Nobody is judging this category yet. Assign a judge above.
          </p>
        )}
      </Panel>

      <Table head={["Nominee", "Judges", "Public vote", "Final score", ""]} empty={!rows.length}>
        {rows.map((row, index) => (
          <tr key={row.nominee.id} className="tabular-nums">
            <td>
              <span className="flex items-center gap-3">
                <Initials name={row.nominee.name} gold={index === 0 && row.combined !== null} />
                <span>
                  <span className="block font-semibold">{row.nominee.name}</span>
                  <span className="text-sm text-muted-foreground">{row.nominee.company}</span>
                </span>
              </span>
            </td>
            <td>
              {points(row.panel)}
              {row.judges ? (
                <span className="text-sm text-muted-foreground">
                  {" "}
                  from {row.judges} {row.judges === 1 ? "judge" : "judges"}
                </span>
              ) : null}
            </td>
            <td>{row.publicScore.toFixed(1)}</td>
            <td className="font-display text-lg font-extrabold">{points(row.combined)}</td>
            <td className="md:text-right">
              <button
                type="button"
                disabled={!judge}
                onClick={() => setOpen(row.nominee)}
                className="btn btn-line cursor-pointer bg-white disabled:opacity-40"
              >
                {judge && scores[scoreKey(judge.id, row.nominee.id)] ? "Edit score" : "Score"}
                <span className="sr-only"> {row.nominee.name}</span>
              </button>
            </td>
          </tr>
        ))}
      </Table>

      <Sheet
        open={!!open || !!editing}
        onOpenChange={(next) => {
          if (next) return;
          setOpen(null);
          setEditing(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto p-5 sm:max-w-lg sm:p-7">
          {open && judge ? (
            <ScoreForm
              key={open.id + judge.id}
              judge={judge}
              nominee={open}
              onDone={() => setOpen(null)}
            />
          ) : editing ? (
            <JudgeForm key={editing.id} judge={editing} onDone={() => setEditing(null)} />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function Winners() {
  const { ballots, scores, judgeShare, winners, published } = useStore();
  const votes = useMemo(() => tally(ballots), [ballots]);
  const awards = categories.flatMap((category) =>
    stages.map((stage) => ({ category, stage: stage.name })),
  );
  const chosen = awards.filter(
    ({ category, stage }) => winners[awardKey(category.slug, stage)],
  ).length;

  function choose(key: string, id: string) {
    const next = { ...winners };
    if (id) next[key] = id;
    else delete next[key];
    setWinners(next);
  }
  function fill() {
    const next = { ...winners };
    for (const { category, stage } of awards) {
      const top = ranking(category.slug, stage, votes, scores, judgeShare)[0];
      const key = awardKey(category.slug, stage);
      if (top && !next[key]) next[key] = top.nominee.id;
    }
    setWinners(next);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <section
        className={`rounded-xl p-5 sm:p-7 ${published ? "bg-gold text-ink" : "bg-ink text-white"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span
              className={`flex size-14 shrink-0 items-center justify-center rounded-lg ${published ? "bg-ink text-gold" : "bg-gold text-ink"}`}
            >
              {published ? (
                <Eye aria-hidden="true" className="size-7" strokeWidth={1.75} />
              ) : (
                <EyeOff aria-hidden="true" className="size-7" strokeWidth={1.75} />
              )}
            </span>
            <div>
              <h2 className="text-xl">
                {published ? "The winners are public" : "The winners are private"}
              </h2>
              <p className={published ? "" : "text-white/75"}>
                {published
                  ? "Anyone can see them on the Winners page."
                  : "Only the Tuzo team can see them until you publish."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {published ? (
              <>
                <Link to="/previous-winners" className="btn btn-ink">
                  See the Winners page
                </Link>
                <button
                  type="button"
                  onClick={() => setPublished(false)}
                  className="btn cursor-pointer border-ink!"
                >
                  Make private
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!chosen}
                onClick={() => {
                  if (
                    window.confirm(`Publish ${chosen} of ${awards.length} winners on the website?`)
                  )
                    setPublished(true);
                }}
                className="btn btn-gold cursor-pointer disabled:opacity-40"
              >
                <Trophy aria-hidden="true" className="size-4" /> Publish winners
              </button>
            )}
          </div>
        </div>
      </section>
      <Panel
        title={`${chosen} of ${awards.length} awards decided`}
        note="Lists are ordered by final score, or by votes where judges haven't scored."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={fill}
              disabled={chosen === awards.length}
              className="btn btn-ink cursor-pointer disabled:opacity-40"
            >
              Fill the rest with leaders
            </button>
            <button
              type="button"
              onClick={() => setWinners({})}
              disabled={!chosen || published}
              className="btn btn-line cursor-pointer disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        }
      >
        <Meter value={(chosen / awards.length) * 100} label="Awards decided" />
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {categories.map((category) => (
            <li
              key={category.slug}
              className="grid gap-x-6 gap-y-3 py-5 last:pb-0 lg:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)] lg:items-center"
            >
              <h3 className="text-base leading-snug">{category.title}</h3>
              {stages.map(({ name }) => {
                const key = awardKey(category.slug, name);
                return (
                  <label key={name} className="block">
                    <span className="mb-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      {winners[key] ? (
                        <Check aria-hidden="true" className="size-4 text-gold-deep" />
                      ) : null}
                      {name}
                      <span className="sr-only">, {category.title}</span>
                    </span>
                    <select
                      value={winners[key] ?? ""}
                      disabled={published}
                      onChange={(change) => choose(key, change.target.value)}
                      className={`${inputClass} disabled:opacity-60 ${winners[key] ? "border-gold-deep font-semibold" : ""}`}
                    >
                      <option value="">Not decided</option>
                      {ranking(category.slug, name, votes, scores, judgeShare).map((row) => (
                        <option key={row.nominee.id} value={row.nominee.id}>
                          {row.nominee.name}
                          {row.combined === null
                            ? `, ${row.votes.toLocaleString("en")} votes`
                            : `, scored ${row.combined.toFixed(1)}`}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

const flagTone = { "To check": "gold", Approved: "green", Voided: "red" } as const;

function FlagCard({ flag }: { flag: VoteFlag }) {
  const [open, setOpen] = useState(false);
  const nominee = nomineeById.get(flag.nomineeId);
  return (
    <li className="dash-card">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <Tag tone={flagTone[flag.state]}>{flag.state}</Tag>
            <span className="text-sm text-muted-foreground">
              {when(flag.ballots.at(-1)?.at ?? "")}
            </span>
          </p>
          <h2 className="mt-3 text-lg">{flag.kind}</h2>
          <p className="mt-1">{flag.reason}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {flag.votes} votes for {nominee?.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {flag.state === "To check" ? (
            <>
              <button
                type="button"
                onClick={() => reviewFlag(flag, "Approved")}
                className="btn btn-gold cursor-pointer"
              >
                <Check aria-hidden="true" className="size-4" /> Approve votes
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Remove ${flag.votes} votes from ${nominee?.name}'s total?`))
                    reviewFlag(flag, "Voided");
                }}
                className="btn btn-line cursor-pointer text-destructive!"
              >
                <X aria-hidden="true" className="size-4" /> Void votes
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => reviewFlag(flag, "To check")}
              className="btn btn-line cursor-pointer"
            >
              <Undo2 aria-hidden="true" className="size-4" /> Undo
            </button>
          )}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="btn cursor-pointer underline underline-offset-4"
          >
            {open ? "Hide payments" : "See payments"}
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-border p-4 sm:p-6">
          <Table head={["Payment", "Payer", "Votes", "Paid with", "Date"]}>
            {flag.ballots.map((ballot) => (
              <tr key={ballot.ref} className="tabular-nums">
                <td className="font-semibold">{ballot.ref}</td>
                <td>{ballot.voter}</td>
                <td>{ballot.votes}</td>
                <td>{ballot.method}</td>
                <td className="whitespace-nowrap">{when(ballot.at)}</td>
              </tr>
            ))}
          </Table>
        </div>
      ) : null}
    </li>
  );
}

export function VoteChecks() {
  const { ballots, clearedFlags } = useStore();
  const flags = useMemo(() => findFlags(ballots, clearedFlags), [ballots, clearedFlags]);
  const options = ["To check", "Approved", "Voided"] as const;
  const [state, setState] = useState<(typeof options)[number]>("To check");
  const shown = flags.filter((flag) => flag.state === state);
  const votesIn = (name: string) =>
    flags.filter((flag) => flag.state === name).reduce((sum, flag) => sum + flag.votes, 0);
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi
          label="Alerts to check"
          value={String(flags.filter((flag) => flag.state === "To check").length)}
          note={`${votesIn("To check")} votes affected`}
        />
        <Kpi label="Votes approved" value={String(votesIn("Approved"))} />
        <Kpi label="Votes voided" value={String(votesIn("Voided"))} />
      </div>
      <Filters label="Alerts" options={options} value={state} onChange={setState} />
      {shown.length ? (
        <ul className="space-y-4">
          {shown.map((flag) => (
            <FlagCard key={flag.id} flag={flag} />
          ))}
        </ul>
      ) : (
        <p className="flex items-center justify-center gap-3 dash-card p-10">
          <ShieldCheck aria-hidden="true" className="size-6 text-gold-deep" />
          {state === "To check" ? "Nothing to check." : `No ${state.toLowerCase()} alerts.`}
        </p>
      )}
      <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
        An alert appears when one payer votes for the same nominee five or more times in an hour, or
        a nominee gets eight or more payments in ten minutes. These are sample alerts on the
        invented nominee, {demoNominee.name}.
      </p>
    </div>
  );
}
