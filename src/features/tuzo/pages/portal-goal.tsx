import { useState } from "react";
import { PartyPopper, Pencil, X } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { saveGoal, seeMilestone, useStore } from "../store";
import { Field, inputClass, Meter } from "../ui";

const milestones = [500, 1000, 2500, 3000, 5000, 7500, 10000];
const number = (value: number) => value.toLocaleString("en");

/** Flat paper pieces that fall once when a milestone is reached. */
function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 26 }, (_, index) => (
        <span
          key={index}
          className={`confetti ${["bg-ink", "bg-white", "bg-gold-deep"][index % 3]}`}
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 9) * 110}ms`,
            rotate: `${(index * 53) % 180}deg`,
          }}
        />
      ))}
    </div>
  );
}

export function VoteGoal({ votes, days }: { votes: number; days: number }) {
  const { goal, milestoneSeen } = useStore();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(goal));
  const wanted = Number(value);
  const valid = Number.isInteger(wanted) && wanted > 0 && wanted <= 1_000_000;
  const left = Math.max(0, goal - votes);
  const reached = milestones.filter((step) => step <= votes).at(-1) ?? 0;
  const next = milestones.find((step) => step > votes);

  return (
    <>
      {reached > milestoneSeen ? (
        <section
          role="status"
          className="relative flex items-center gap-4 rounded-xl bg-gold p-5 pr-14 sm:gap-6 sm:p-7 sm:pr-16"
        >
          <Confetti />
          <PartyPopper aria-hidden="true" className="relative size-9 shrink-0" strokeWidth={1.5} />
          <div className="relative">
            <h2 className="text-xl">You've passed {number(reached)} votes.</h2>
            <p className="mt-1">
              Thank your supporters while they're paying attention.{" "}
              <Link
                to="/portal"
                search={{ view: "posts" }}
                className="font-semibold underline underline-offset-4"
              >
                Write a post
              </Link>
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => seeMilestone(reached)}
            className="absolute right-2 top-2 flex size-11 cursor-pointer items-center justify-center"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </section>
      ) : null}
      <section className="dash-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg">Your vote goal</h2>
            <p className="mt-1 text-muted-foreground">
              {!left
                ? "Goal reached. Set a bigger one and keep going."
                : days
                  ? `${number(left)} to go. That's ${number(Math.ceil(left / days))} votes a day until voting closes.`
                  : `Voting has closed, ${number(left)} short of your goal.`}
            </p>
          </div>
          {editing ? null : (
            <button
              type="button"
              onClick={() => {
                setValue(String(goal));
                setEditing(true);
              }}
              className="btn btn-line cursor-pointer"
            >
              <Pencil aria-hidden="true" className="size-4" /> Change goal
            </button>
          )}
        </div>
        {editing ? (
          <form
            className="mt-5 flex max-w-md flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!valid) return;
              saveGoal(wanted);
              setEditing(false);
            }}
          >
            <Field
              label="Target votes"
              className="min-w-40 flex-1"
              error={valid ? undefined : "Enter a whole number above 0."}
            >
              {(props) => (
                <input
                  {...props}
                  inputMode="numeric"
                  value={value}
                  onChange={(change) => setValue(change.target.value.replace(/\D/g, ""))}
                  className={inputClass}
                />
              )}
            </Field>
            <button type="submit" className="btn btn-gold min-h-12 cursor-pointer">
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn btn-line min-h-12 cursor-pointer"
            >
              Cancel
            </button>
          </form>
        ) : null}
        <p className="mb-2 mt-5 flex items-baseline justify-between gap-4 tabular-nums">
          <strong className="font-display text-xl">{number(votes)}</strong>
          <span className="text-muted-foreground">Goal {number(goal)}</span>
        </p>
        <Meter value={(votes / goal) * 100} label="Progress to your vote goal" />
        {next ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Next milestone: {number(next)} votes, {number(next - votes)} away
          </p>
        ) : null}
      </section>
    </>
  );
}
