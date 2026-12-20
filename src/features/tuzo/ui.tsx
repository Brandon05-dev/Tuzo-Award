import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  CalendarDays,
  Check,
  CreditCard,
  LogOut,
  Menu,
  Minus,
  Plus,
  Smartphone,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { activeTabClass, InstallButton, TabBar, tabClass } from "./app";
import { qrSquares } from "./canvas";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-12 w-full rounded-lg border border-input bg-white px-3.5 text-base text-ink transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-ink/50 focus:border-ink focus:outline-none focus:ring-4 focus:ring-gold/35 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

/** An icon set inside the left edge of a form control. Give the control `pl-11`. */
export function WithIcon({ Icon, children }: { Icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="group/field relative">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-muted-foreground transition-colors group-focus-within/field:text-gold-deep"
      />
      {children}
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  required = false,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | undefined;
  hint?: string;
  className?: string;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby": error || hint ? `${id}-note` : undefined,
      })}
      {error || hint ? (
        <p
          id={`${id}-note`}
          className={cn("mt-1.5 text-sm", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

export function Choice({
  selected,
  onSelect,
  children,
  className,
  disabled = false,
}: {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "cursor-pointer rounded-md border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed",
        selected
          ? "border-gold-deep bg-gold text-ink ring-1 ring-gold-deep"
          : "border-input bg-white hover:border-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Stepper({
  value,
  min = 1,
  max,
  onChange,
  label,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const button =
    "flex size-11 cursor-pointer items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed";
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-md border border-input bg-white text-ink"
    >
      <button
        type="button"
        aria-label="Fewer"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output className="w-12 text-center font-semibold tabular-nums">{value}</output>
      <button
        type="button"
        aria-label="More"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

export function Steps({ names, current }: { names: string[]; current: number }) {
  return (
    <ol className="flex gap-2">
      {names.map((name, index) => (
        <li key={name} aria-current={index === current ? "step" : undefined} className="flex-1">
          <span
            className={cn("block h-1.5 rounded-full", index <= current ? "bg-gold" : "bg-border")}
          />
          <span
            className={cn(
              "mt-2.5 flex items-center gap-1.5 text-sm",
              index === current ? "font-bold" : "text-muted-foreground",
            )}
          >
            {index < current ? (
              <Check aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
            ) : null}
            <span className="whitespace-nowrap">{name}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const payMethods = ["M-Pesa", "Airtel Money", "Card"];

export function PayMethod({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Pay with</legend>
      <div className="grid grid-cols-1 gap-2 min-[22rem]:grid-cols-3">
        {payMethods.map((method) => (
          <Choice
            key={method}
            selected={value === method}
            onSelect={() => onChange(method)}
            className="px-2 text-center text-sm font-semibold"
          >
            {method}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}

/** Plays the payment step. Nothing is sent: the delay stands in for the provider's reply. */
export function PayProgress({
  method,
  phone,
  amount,
  onDone,
}: {
  method: string;
  phone: string;
  amount: string;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2600);
    return () => window.clearTimeout(timer);
    // The payment runs once, when this screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const card = method === "Card";
  const Icon = card ? CreditCard : Smartphone;
  return (
    <div role="status" className="flex flex-col items-center px-4 py-14 text-center">
      <span className="flex size-20 items-center justify-center bg-gold motion-safe:animate-pulse">
        <Icon aria-hidden="true" className="size-9" />
      </span>
      <h2 className="mt-7 text-2xl sm:text-3xl">
        {card ? "Confirming with your bank" : "Check your phone"}
      </h2>
      <p className="mt-3 max-w-sm leading-relaxed text-muted-foreground">
        {card
          ? `We're asking your bank to approve ${amount}.`
          : `We've sent a ${method} request for ${amount} to ${phone}. Enter your PIN to approve it.`}
      </p>
      <p className="mt-6 text-sm text-muted-foreground">Demo payment, approved automatically</p>
    </div>
  );
}

export function QrCode({ value, className }: { value: string; className?: string }) {
  const { size, path } = useMemo(() => qrSquares(value), [value]);
  return (
    <svg
      role="img"
      aria-label={`QR code for ${value}`}
      viewBox={`-3 -3 ${size + 6} ${size + 6}`}
      shapeRendering="crispEdges"
      className={cn("bg-white text-black", className)}
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}

/** One-series line chart. Point at a day, or use the arrow keys, to read its value. */
export function TrendChart({
  title,
  note,
  unit,
  rows,
}: {
  title: string;
  note?: string;
  unit: string;
  rows: { label: string; value: number }[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const peak = Math.max(1, ...rows.map((row) => row.value));
  const step = 10 ** Math.floor(Math.log10(peak));
  const top =
    [1, 2, 2.5, 5, 10].map((times) => times * step).find((value) => value >= peak) ?? peak;
  const x = (index: number) => (index / Math.max(1, rows.length - 1)) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const line = rows.map((row, index) => `${x(index)},${y(row.value)}`).join(" ");
  const point = active === null ? undefined : rows[active];
  const compact = (value: number) => value.toLocaleString("en", { notation: "compact" });
  const ticks = [0, Math.floor((rows.length - 1) / 2), rows.length - 1];
  return (
    <figure className="dash-card min-w-0 p-5 sm:p-6">
      <figcaption className="font-display text-lg font-bold">{title}</figcaption>
      {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
      <div className="mt-6 grid grid-cols-[2.5rem_1fr]">
        <div
          aria-hidden="true"
          className="relative h-48 text-xs tabular-nums text-muted-foreground sm:h-60"
        >
          {[1, 0.5, 0].map((share) => (
            <span
              key={share}
              className="absolute -translate-y-1/2"
              style={{ top: `${(1 - share) * 100}%` }}
            >
              {compact(top * share)}
            </span>
          ))}
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${title}, by day`}
          aria-valuemin={0}
          aria-valuemax={rows.length - 1}
          aria-valuenow={active ?? rows.length - 1}
          aria-valuetext={`${(point ?? rows.at(-1))?.label}: ${(point ?? rows.at(-1))?.value.toLocaleString("en")} ${unit}`}
          className="relative h-48 cursor-crosshair touch-pan-y sm:h-60"
          onPointerMove={(move) => {
            const box = move.currentTarget.getBoundingClientRect();
            const share = (move.clientX - box.left) / box.width;
            setActive(
              Math.max(0, Math.min(rows.length - 1, Math.round(share * (rows.length - 1)))),
            );
          }}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(key) => {
            const move = key.key === "ArrowLeft" ? -1 : key.key === "ArrowRight" ? 1 : 0;
            if (!move) return;
            key.preventDefault();
            setActive(Math.max(0, Math.min(rows.length - 1, (active ?? rows.length - 1) + move)));
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full overflow-visible"
          >
            {[0, 50, 100].map((level) => (
              <line
                key={level}
                x1="0"
                x2="100"
                y1={level}
                y2={level}
                stroke="var(--border)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polygon points={`0,100 ${line} 100,100`} fill="var(--gold)" opacity="0.22" />
            <polyline
              points={line}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {point && active !== null ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <span
                className="absolute inset-y-0 w-px bg-ink/30"
                style={{ left: `${x(active)}%` }}
              />
              <span
                className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-white"
                style={{ left: `${x(active)}%`, top: `${y(point.value)}%` }}
              />
              <span
                className="absolute -top-3 whitespace-nowrap rounded-sm bg-ink px-2.5 py-1.5 text-sm text-white"
                style={{
                  left: `${x(active)}%`,
                  transform: `translateX(-${x(active)}%)`,
                }}
              >
                <strong className="tabular-nums">{point.value.toLocaleString("en")}</strong> {unit},{" "}
                {point.label}
              </span>
            </div>
          ) : null}
        </div>
        <span />
        <div aria-hidden="true" className="mt-3 flex justify-between text-xs text-muted-foreground">
          {ticks.map((index) => (
            <span key={index}>{rows[index]?.label}</span>
          ))}
        </div>
      </div>
    </figure>
  );
}

const tones = {
  gold: "bg-gold text-ink",
  green: "bg-[oklch(0.93_0.06_155)] text-[oklch(0.36_0.09_155)]",
  red: "bg-[oklch(0.94_0.03_27)] text-[oklch(0.45_0.15_27)]",
  plain: "bg-cream text-ink",
};

export function Tag({
  tone = "plain",
  children,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-sm font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** One-series bar list: the value is printed beside every bar, so it doubles as the table. */
export function BarList({
  title,
  note,
  rows,
}: {
  title: string;
  note?: string;
  rows: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <figure className="@container dash-card min-w-0 p-5 sm:p-6">
      <figcaption className="font-display text-lg font-bold">{title}</figcaption>
      {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
      <dl className="mt-5 space-y-3">
        {rows.map((row) => (
          <div
            key={row.label}
            title={`${row.label}: ${row.value.toLocaleString("en")}`}
            className="group grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-sm @md:grid-cols-[minmax(0,12rem)_1fr_4rem]"
          >
            <dt className="min-w-0 @md:truncate">{row.label}</dt>
            <dd
              aria-hidden="true"
              className="order-last col-span-2 h-3 @md:order-none @md:col-span-1 @md:h-4"
            >
              <span
                className="block h-full rounded-r-[4px] bg-ink group-hover:bg-gold"
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </dd>
            <dd className="text-right tabular-nums">{row.value.toLocaleString("en")}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function Kpi({
  label,
  value,
  note,
  Icon,
}: {
  label: string;
  value: string;
  note?: string;
  Icon?: LucideIcon;
}) {
  return (
    <div className="dash-card min-w-0 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon ? (
          <span className="-mr-1 -mt-1 flex size-9 shrink-0 items-center justify-center rounded-lg bg-gold max-[26rem]:hidden">
            <Icon aria-hidden="true" className="size-[1.125rem]" strokeWidth={2} />
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-display text-xl font-extrabold tracking-tight tabular-nums sm:text-[1.75rem] sm:leading-tight">
        {value}
      </p>
      {note ? <p className="mt-1 text-sm text-muted-foreground">{note}</p> : null}
    </div>
  );
}

/** A person's or company's initials, standing in for a picture. */
export function Initials({ name, gold = false }: { name: string; gold?: boolean }) {
  const letters = name
    .replace(/^Dr\. /, "")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold",
        gold ? "bg-gold text-ink" : "bg-ink text-gold",
      )}
    >
      {letters}
    </span>
  );
}

/** The band that opens each dashboard's overview. */
export function DashBanner({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-xl bg-ink p-5 text-white sm:p-8 lg:pr-72">
      <div
        aria-hidden="true"
        className="page-slant absolute inset-y-0 right-0 -z-10 hidden w-64 bg-ink-line lg:block"
      />
      <img
        src="/images/trophy.webp"
        alt=""
        width={401}
        height={659}
        className="absolute -bottom-10 right-14 -z-10 hidden h-64 w-auto lg:block"
      />
      <h2 className="text-xl sm:text-2xl">{title}</h2>
      <p className="mt-2 max-w-xl leading-relaxed text-white/75">{text}</p>
      <div className="mt-5 flex flex-wrap gap-3">{children}</div>
    </section>
  );
}

/** A table on wide screens; on phones each row becomes a labelled card. */
export function Table({
  head,
  children,
  empty,
}: {
  head: string[];
  children: ReactNode;
  empty?: boolean;
}) {
  const rows = Children.map(children, (row) => {
    if (!isValidElement(row)) return row;
    const element = row as ReactElement<{ children: ReactNode }>;
    return cloneElement(element, {
      children: Children.map(element.props.children, (cell, index) =>
        isValidElement(cell)
          ? cloneElement(cell as ReactElement<Record<string, unknown>>, {
              "data-label": head[index] ?? "",
            })
          : cell,
      ),
    });
  });
  return (
    <div className="card-table rounded-xl md:overflow-x-auto md:border md:border-border md:bg-white md:shadow-[0_1px_2px_oklch(0.235_0.045_265/5%)]">
      <table className="w-full text-left text-[0.9375rem]">
        <thead className="border-b border-border bg-cream text-sm">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border [&_tr]:transition-colors md:[&_tr:hover]:bg-cream/60">
          {empty ? (
            <tr>
              <td colSpan={head.length} className="py-10! text-center text-muted-foreground">
                Nothing here yet.
              </td>
            </tr>
          ) : (
            rows
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Sign-in used by the admin and the nominee portal. The demo accepts the prefilled details. */
export function SignIn({
  title,
  heading,
  children,
  email,
  onOpen,
}: {
  title: string;
  heading: string;
  children: ReactNode;
  email: string;
  onOpen: () => void;
}) {
  const [busy, setBusy] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    window.setTimeout(onOpen, 500);
  }
  return (
    <>
      <main className="grid min-h-svh lg:grid-cols-2">
        <div className="flex flex-col justify-between overflow-hidden bg-gold px-6 pt-6 sm:px-14 sm:pt-12">
          <Link to="/" aria-label="Tuzo Awards home" className="self-start">
            <img
              src="/brand/logo-ink.png"
              alt="Tuzo Awards"
              width={334}
              height={160}
              className="h-12 w-auto sm:h-14"
            />
          </Link>
          <p className="mt-8 max-w-lg font-display text-3xl font-extrabold leading-[1.02] tracking-tight sm:mt-10 sm:text-4xl">
            {heading}
          </p>
          <img
            src="/images/trophy.webp"
            alt=""
            width={401}
            height={659}
            className="mt-8 hidden h-[26rem] w-auto self-end lg:block"
          />
          <span className="h-7 lg:hidden" />
        </div>
        <div className="flex items-start px-6 py-10 sm:px-14 sm:py-14 lg:items-center">
          <form onSubmit={submit} className="w-full max-w-md">
            <h1 className="text-2xl sm:text-3xl">{title}</h1>
            <p className="mt-3 leading-relaxed text-muted-foreground">{children}</p>
            <div className="mt-7 grid gap-5">
              <Field label="Email address">
                {(props) => (
                  <input
                    {...props}
                    type="email"
                    required
                    defaultValue={email}
                    autoComplete="off"
                    className={inputClass}
                  />
                )}
              </Field>
              <Field label="One-time code" hint="Already filled in for the demo.">
                {(props) => (
                  <input
                    {...props}
                    inputMode="numeric"
                    required
                    defaultValue="482 190"
                    autoComplete="off"
                    className={`${inputClass} tracking-[0.2em]`}
                  />
                )}
              </Field>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn btn-ink mt-7 w-full cursor-pointer disabled:opacity-60"
            >
              {busy ? "Signing in" : "Sign in"}
            </button>
            <Link to="/" className="mt-5 inline-block underline underline-offset-4">
              Back to the website
            </Link>
          </form>
        </div>
      </main>
    </>
  );
}

/** White working surface used across the admin and the portal. */
export function Panel({
  title,
  note,
  actions,
  className,
  children,
}: {
  title?: string;
  note?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("dash-card min-w-0 p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h2 className="text-lg">{title}</h2>
            {note ? <p className="mt-1 text-sm text-muted-foreground">{note}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** A row of buttons where one is chosen. */
export function Filters<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "min-h-11 cursor-pointer rounded-lg border px-4 font-medium transition-colors",
            value === option
              ? "border-ink bg-ink text-white"
              : "border-border bg-white hover:border-ink",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function Meter({ value, label }: { value: number; label: string }) {
  const share = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(share)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-border"
    >
      <span
        className="block h-full rounded-full bg-gold transition-[width] duration-700"
        style={{ width: `${share}%` }}
      />
    </div>
  );
}

export type DashItem = {
  view: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  /** Starts a new heading in the sidebar. */
  group?: string;
};

/** Frame shared by the admin and the nominee portal. */
export function DashShell({
  to,
  name,
  user,
  role,
  items,
  tabs,
  view,
  title,
  lead,
  actions,
  onSignOut,
  children,
}: {
  to: "/admin" | "/portal";
  name: string;
  user: string;
  role: string;
  items: DashItem[];
  /** The views on the phone tab bar, with the short names they go by there. */
  tabs: Record<string, string>;
  view: string;
  title: string;
  lead?: string;
  actions?: ReactNode;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const account = (
    <span className="flex min-w-0 items-center gap-3">
      <Initials name={user} gold />
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-semibold">{user}</span>
        <span className="block truncate text-sm opacity-65">{role}</span>
      </span>
    </span>
  );
  return (
    <div className="min-h-svh bg-[oklch(0.975_0.005_95)] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] print:block print:bg-white">
      <aside className="sticky top-0 z-30 bg-ink pt-[env(safe-area-inset-top)] text-white lg:flex lg:h-svh lg:flex-col">
        <div className="flex items-center gap-4 px-5 py-3 sm:px-8 lg:border-b lg:border-ink-line lg:px-6 lg:py-5">
          <Link to="/" aria-label="Tuzo Awards home" className="mr-auto">
            <img
              src="/brand/logo-gold.png"
              alt="Tuzo Awards"
              width={417}
              height={200}
              className="h-10 w-auto lg:h-12"
            />
          </Link>
          <p className="text-sm font-semibold text-white/75 max-[22rem]:hidden lg:hidden">{name}</p>
        </div>
        <div
          id="dash-nav"
          className={cn(
            "absolute inset-x-0 top-full max-h-[calc(100svh-4rem-env(safe-area-inset-top)-var(--tabs))] flex-col overflow-y-auto border-t border-ink-line bg-ink lg:static lg:flex lg:max-h-none lg:min-h-0 lg:flex-1 lg:overflow-visible lg:border-0",
            open ? "flex" : "hidden",
          )}
        >
          <nav
            aria-label={name}
            className="px-3 py-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-color:var(--ink-line)_transparent] lg:[scrollbar-width:thin]"
          >
            <ul className="space-y-0.5">
              {items.map((item) => (
                <li key={item.view}>
                  {item.group ? (
                    <span className="block px-3 pb-1.5 pt-4 text-xs font-semibold text-white/55">
                      {item.group}
                    </span>
                  ) : null}
                  <Link
                    to={to}
                    search={{ view: item.view }}
                    onClick={() => setOpen(false)}
                    aria-current={item.view === view ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors lg:min-h-10 [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
                      item.view === view
                        ? "bg-gold text-ink"
                        : "text-white/80 hover:bg-ink-soft hover:text-white [&_svg]:text-gold",
                    )}
                  >
                    {item.icon}
                    {item.label}
                    {item.badge ? (
                      <span
                        className={cn(
                          "ml-auto min-w-6 rounded-full px-2 text-center text-sm font-semibold tabular-nums",
                          item.view === view ? "bg-ink text-white" : "bg-gold text-ink",
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-ink-line p-4">
            {account}
            <InstallButton className="btn btn-line-light mt-4 w-full" />
            <div className="mt-2 flex justify-between gap-3 text-sm text-white/75">
              <Link to="/" className="flex min-h-11 items-center hover:text-white">
                Website
              </Link>
              <button
                type="button"
                onClick={onSignOut}
                className="flex min-h-11 cursor-pointer items-center gap-2 hover:text-white"
              >
                <LogOut aria-hidden="true" className="size-4" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0">
        <div className="no-print hidden h-[4.625rem] items-center justify-between gap-6 border-b border-border bg-white px-8 lg:flex xl:px-10">
          <p className="text-sm text-muted-foreground">
            {name} <span aria-hidden="true">/</span>{" "}
            <span className="font-semibold text-ink">
              {items.find((item) => item.view === view)?.label}
            </span>
          </p>
          <div className="flex items-center gap-6">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-4 text-gold-deep" />
              Wednesday 2 December 2026
            </p>
            <span aria-hidden="true" className="h-8 w-px bg-border" />
            {account}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[96rem] px-4 py-6 sm:px-8 sm:py-8 xl:px-10">
          <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl">{title}</h1>
              {lead ? <p className="mt-1 text-muted-foreground">{lead}</p> : null}
            </div>
            {actions}
          </div>
          {children}
        </div>
      </main>
      <TabBar label={`${name} tabs`}>
        {items
          .filter((item) => tabs[item.view])
          .map((item) => {
            const active = !open && item.view === view;
            return (
              <Link
                key={item.view}
                to={to}
                search={{ view: item.view }}
                onClick={() => setOpen(false)}
                aria-current={item.view === view ? "page" : undefined}
                className={cn(tabClass, active && activeTabClass)}
              >
                <span className="relative">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-gold px-1 text-center text-[0.6875rem] font-bold leading-4 text-ink">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                {tabs[item.view]}
              </Link>
            );
          })}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="dash-nav"
          onClick={() => setOpen(!open)}
          className={cn(tabClass, (open || !tabs[view]) && activeTabClass)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {open ? "Close" : "More"}
        </button>
      </TabBar>
    </div>
  );
}
