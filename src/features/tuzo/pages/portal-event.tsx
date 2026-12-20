import { useState } from "react";
import { Check, FileText, Printer, Trash2, Upload as UploadIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { documentKinds, NOMINEE_PASS } from "../operations";
import { makeRef, saveDocument, saveRsvp, stamp, useStore, when, type Rsvp } from "../store";
import { Choice, Field, inputClass, Meter, Panel, Stepper, Tag } from "../ui";
import { Pass } from "./tickets";

const MAX_BYTES = 10_000_000;
export const fileSize = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1e6).toFixed(1)} MB`;

export function Documents() {
  const { documents } = useStore();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const needed = documentKinds.filter((kind) => kind.required);
  const ready = needed.filter((kind) => documents[kind.id]).length;
  const missing = needed.filter((kind) => !documents[kind.id]);

  function choose(kind: (typeof documentKinds)[number], file: File | undefined) {
    if (!file) return;
    const extension = `.${file.name.split(".").at(-1)?.toLowerCase()}`;
    const error = !kind.accept.split(",").includes(extension)
      ? `Choose one of these file types: ${kind.accept.replaceAll(",", ", ")}.`
      : file.size > MAX_BYTES
        ? "Choose a file smaller than 10 MB."
        : "";
    setErrors({ ...errors, [kind.id]: error });
    if (!error) saveDocument(kind.id, { file: file.name, size: file.size, at: stamp() });
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <ul className="grid gap-4 md:grid-cols-2">
        {documentKinds.map((kind) => {
          const saved = documents[kind.id];
          const error = errors[kind.id];
          return (
            <li key={kind.id} className="flex flex-col dash-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex size-12 items-center justify-center rounded-lg ${saved ? "bg-gold" : "bg-cream"}`}
                >
                  <FileText aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
                <Tag tone={saved ? "green" : kind.required ? "gold" : "plain"}>
                  {saved ? "Uploaded" : kind.required ? "Missing" : "Optional"}
                </Tag>
              </div>
              <h2 className="mt-4 text-lg">{kind.name}</h2>
              <p className="text-sm text-muted-foreground">{kind.hint}</p>
              {saved ? (
                <p className="mt-4 rounded-lg bg-cream p-3 text-sm">
                  <span className="block break-words font-semibold">{saved.file}</span>
                  <span className="text-muted-foreground">
                    {fileSize(saved.size)}, {when(saved.at)}
                  </span>
                </p>
              ) : null}
              {error ? (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <label
                  className={`btn cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold-deep ${saved ? "btn-line" : "btn-gold"}`}
                >
                  <UploadIcon aria-hidden="true" className="size-4" />
                  {saved ? "Replace" : "Choose file"}
                  <input
                    type="file"
                    aria-label={`${kind.name} file`}
                    accept={kind.accept}
                    className="sr-only"
                    onChange={(change) => {
                      choose(kind, change.target.files?.[0]);
                      change.target.value = "";
                    }}
                  />
                </label>
                {saved ? (
                  <button
                    type="button"
                    aria-label={`Remove ${kind.name}`}
                    onClick={() => saveDocument(kind.id, null)}
                    className="btn btn-line cursor-pointer px-3"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="rounded-xl bg-ink p-5 text-white sm:p-7 xl:sticky xl:top-8">
        <h2 className="text-lg">
          {missing.length ? `${ready} of ${needed.length} ready` : "Ready for the judges"}
        </h2>
        <div className="mt-4">
          <Meter value={(ready / needed.length) * 100} label="Judging documents uploaded" />
        </div>
        <ul className="mt-5 space-y-3">
          {needed.map((kind) => (
            <li key={kind.id} className="flex items-center gap-3">
              <span
                className={`flex size-6 items-center justify-center rounded-full ${documents[kind.id] ? "bg-gold text-ink" : "border border-white/40"}`}
              >
                {documents[kind.id] ? <Check aria-hidden="true" className="size-4" /> : null}
              </span>
              {kind.name}
              <span className="sr-only">{documents[kind.id] ? " uploaded" : " missing"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-ink-line pt-5 text-sm leading-relaxed text-white/75">
          Only the judges and the Tuzo team see these. Judging starts on 7 December.
        </p>
      </aside>
    </div>
  );
}

const diets = ["No special diet", "Vegetarian", "Vegan", "Halal", "Gluten free", "Other"];

export function Ceremony() {
  const { rsvp, profile, seating } = useStore();
  const [editing, setEditing] = useState(!rsvp);
  const [error, setError] = useState("");
  const [form, setForm] = useState<Rsvp>(
    rsvp ?? {
      ref: makeRef("R26"),
      attending: true,
      guests: [],
      diet: "No special diet",
      access: "",
      from: "Nairobi",
      arrives: "2026-12-10",
      hotel: false,
      pickup: false,
    },
  );
  const set = (change: Partial<Rsvp>) => setForm({ ...form, ...change });
  const table = rsvp ? seating[rsvp.ref] : undefined;

  if (rsvp && !editing)
    return (
      <div className="max-w-4xl">
        {rsvp.attending ? (
          <>
            <h2 className="text-xl">See you in Nairobi, {profile.name.split(" ")[0]}.</h2>
            <p className="mt-2 text-muted-foreground">
              Show this code at the door. It's already on the Tuzo team's guest list.
            </p>
            <div className="mt-6">
              <Pass
                name={[profile.name, ...rsvp.guests].join(", ")}
                ticket={NOMINEE_PASS}
                qty={1 + rsvp.guests.length}
                reference={rsvp.ref}
              />
            </div>
            <p className="mt-5 font-semibold">
              {table ? `You're at table ${table}.` : "Your table will appear here once it's set."}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-xl">We'll miss you.</h2>
            <p className="mt-2 text-muted-foreground">
              You've said you can't come. You can change your reply any time before the ceremony.
            </p>
          </>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {rsvp.attending ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-ink cursor-pointer"
            >
              <Printer aria-hidden="true" className="size-4" /> Print pass
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setForm(rsvp);
              setEditing(true);
            }}
            className="btn btn-line cursor-pointer bg-white"
          >
            Change my reply
          </button>
          <Link to="/events" className="btn underline underline-offset-4">
            See the programme
          </Link>
        </div>
      </div>
    );

  return (
    <form
      className="max-w-4xl space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const names = form.guests.map((guest) => guest.trim());
        if (form.attending && names.some((name) => !name)) {
          setError("Enter each guest's name.");
          return;
        }
        setError("");
        saveRsvp({ ...form, guests: form.attending ? names : [] });
        setEditing(false);
        window.scrollTo({ top: 0 });
      }}
    >
      <Panel title="Will you be there?" note="Tuzo Awards Night 2026, 12 December, Kilele Hall">
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice selected={form.attending} onSelect={() => set({ attending: true })}>
            <span className="font-semibold">Yes, I'll be there</span>
          </Choice>
          <Choice selected={!form.attending} onSelect={() => set({ attending: false })}>
            <span className="font-semibold">No, I can't come</span>
          </Choice>
        </div>
      </Panel>
      {form.attending ? (
        <>
          <Panel title="Your guests" note="Nominees may bring up to two guests.">
            <Stepper
              label="Number of guests"
              value={form.guests.length}
              min={0}
              max={2}
              onChange={(count) =>
                set({ guests: Array.from({ length: count }, (_, i) => form.guests[i] ?? "") })
              }
            />
            {form.guests.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {form.guests.map((guest, index) => (
                  <Field
                    key={index}
                    label={`Guest ${index + 1} name`}
                    error={error && !guest.trim() ? error : undefined}
                  >
                    {(props) => (
                      <input
                        {...props}
                        value={guest}
                        onChange={(change) =>
                          set({
                            guests: form.guests.map((name, at) =>
                              at === index ? change.target.value : name,
                            ),
                          })
                        }
                        className={inputClass}
                      />
                    )}
                  </Field>
                ))}
              </div>
            ) : null}
          </Panel>
          <Panel title="Food and access">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Dietary needs">
                {(props) => (
                  <select
                    {...props}
                    value={form.diet}
                    onChange={(change) => set({ diet: change.target.value })}
                    className={inputClass}
                  >
                    {diets.map((diet) => (
                      <option key={diet}>{diet}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Access needs (optional)">
                {(props) => (
                  <input
                    {...props}
                    value={form.access}
                    placeholder="For example, step-free seating"
                    onChange={(change) => set({ access: change.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
          </Panel>
          <Panel title="Getting there">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Travelling from">
                {(props) => (
                  <input
                    {...props}
                    value={form.from}
                    onChange={(change) => set({ from: change.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="Arriving on">
                {(props) => (
                  <input
                    {...props}
                    type="date"
                    min="2026-12-05"
                    max="2026-12-11"
                    value={form.arrives}
                    onChange={(change) => set({ arrives: change.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              {(
                [
                  ["hotel", "Send me hotel suggestions"],
                  ["pickup", "I need an airport pickup"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(change) => set({ [key]: change.target.checked })}
                    className="size-5 accent-ink"
                  />
                  {label}
                </label>
              ))}
            </div>
          </Panel>
        </>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-gold cursor-pointer">
          {form.attending ? "Confirm and get my pass" : "Send my reply"}
        </button>
        {rsvp ? (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="btn btn-line cursor-pointer bg-white"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
