import { useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  Award,
  Building2,
  CalendarDays,
  Check,
  Clock,
  Globe,
  Hash,
  HeartHandshake,
  Lightbulb,
  Link2,
  Mail,
  PenLine,
  Phone,
  SearchCheck,
  TrendingUp,
  Upload,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

import { PageHero, Section } from "../components";
import { AfterNomination, Journey } from "../sections";
import { categories, categoryTitle, countryNames } from "../site";
import { addNomination, makeRef, stamp, useStore, type Nomination } from "../store";
import { Choice, Field, inputClass, Steps, Tag, WithIcon } from "../ui";

const empty = {
  founder: "",
  email: "",
  phone: "",
  country: "",
  company: "",
  website: "",
  category: "",
  founded: "",
  team: "",
  social: "",
  story: "",
  nominator: "",
  nominatorEmail: "",
};
type Values = typeof empty;
type Key = keyof Values;

const required: Record<string, string> = {
  founder: "Enter the founder's name.",
  email: "Enter an email address, like name@example.com.",
  country: "Choose a country.",
  company: "Enter the company or venture name.",
  category: "Choose an award category.",
  story: "Write at least 40 characters, and replace every part in [brackets].",
  nominator: "Enter your name.",
  nominatorEmail: "Enter an email address, like name@example.com.",
};

const fieldIcons: Partial<Record<Key, LucideIcon>> = {
  founder: UserRound,
  email: Mail,
  phone: Phone,
  country: Globe,
  company: Building2,
  website: Link2,
  category: Award,
  founded: CalendarDays,
  team: UsersRound,
  social: AtSign,
  nominator: UserRound,
  nominatorEmail: Mail,
};

const criteria = [
  "Impact on customers and community",
  "Originality",
  "Growth so far",
  "Leadership",
  "Staying power",
];

const valid = (key: Key, value: string) =>
  key === "email" || key === "nominatorEmail"
    ? /^\S+@\S+\.\S+$/.test(value)
    : key === "story"
      ? value.trim().length >= 40 && !/\[[^\]]+\]/.test(value)
      : !!value.trim();

const progress = {
  New: ["gold", "Received. The Tuzo team will review it shortly."],
  "Needs info": ["plain", "The Tuzo team has asked for more details by email."],
  Approved: ["green", "Approved for Tuzo Awards 2027."],
  Declined: ["red", "Not taken forward this time."],
} as const;

function Track() {
  const { nominations } = useStore();
  const [value, setValue] = useState("N27-4K7Q2M");
  const [asked, setAsked] = useState("");
  const found = nominations.find((item) => item.ref === asked);
  const reached = found ? (found.status === "New" ? 0 : found.status === "Needs info" ? 1 : 2) : -1;
  return (
    <Section tone="cream">
      <div className="grid overflow-hidden rounded-xl bg-white shadow-[0_16px_48px_oklch(0.235_0.045_265/12%)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="bg-ink p-6 text-white sm:p-8">
          <span className="flex size-12 items-center justify-center rounded-lg bg-gold text-ink">
            <SearchCheck aria-hidden="true" className="size-6" strokeWidth={1.75} />
          </span>
          <h2 className="mt-5 text-xl sm:text-2xl">Already nominated someone?</h2>
          <p className="mt-2 leading-relaxed text-white/80">
            Enter your reference to see where the nomination stands.
          </p>
        </div>
        <form
          className="p-6 sm:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            setAsked(value.trim().toUpperCase());
          }}
        >
          <Field label="Nomination reference">
            {(props) => (
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <WithIcon Icon={Hash}>
                    <input
                      {...props}
                      value={value}
                      onChange={(change) => setValue(change.target.value)}
                      className={`${inputClass} pl-11 font-semibold tabular-nums`}
                    />
                  </WithIcon>
                </div>
                <button type="submit" className="btn btn-ink h-12 shrink-0 cursor-pointer">
                  Check status
                </button>
              </div>
            )}
          </Field>
          <div role="status">
            {found ? (
              <div className="mt-5 rounded-lg border border-border p-5">
                <p className="flex flex-wrap items-center justify-between gap-3">
                  <strong className="font-display text-lg">{found.founder}</strong>
                  <Tag tone={progress[found.status][0]}>{found.status}</Tag>
                </p>
                <div aria-hidden="true" className="mt-4 grid grid-cols-3 gap-1.5">
                  {["Received", "In review", "Decision"].map((name, index) => (
                    <span
                      key={name}
                      className={`border-t-4 pt-2 text-sm ${index <= reached ? "border-gold font-semibold" : "border-border text-muted-foreground"}`}
                    >
                      {name}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-muted-foreground">{progress[found.status][1]}</p>
              </div>
            ) : asked ? (
              <p className="mt-4 text-destructive">
                No nomination has that reference. Check it and try again.
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </Section>
  );
}

/** Outlines that get someone past a blank box. The gaps in [brackets] are theirs to fill. */
const templates: [LucideIcon, string, string][] = [
  [
    TrendingUp,
    "Growth story",
    "[Name] started [company] in [year] with [how it began]. Today it serves [number] customers in [places] and employs [number] people. In the past year it has [biggest result].",
  ],
  [
    Lightbulb,
    "Innovation",
    "[Company] solves [problem] for [who has it]. Before, people had to [old way]. Now they can [new way], and [number] already do. What makes it different is [what nobody else does].",
  ],
  [
    HeartHandshake,
    "Community impact",
    "[Name] leads [company], which helps [who it helps] by [what it does]. So far it has reached [number] people in [places]. One person whose life changed is [example].",
  ],
];

/** A file picker drawn as a drop area. The real input lies over it, so dropping a file works. */
function FileBox({
  label,
  hint,
  multiple = false,
  accept,
}: {
  label: string;
  hint: string;
  multiple?: boolean;
  accept?: string;
}) {
  const [names, setNames] = useState<string[]>([]);
  return (
    <Field label={label}>
      {(props) => (
        <div className="relative flex min-h-24 items-center gap-4 rounded-lg border-2 border-dashed border-input bg-cream p-4 transition-colors focus-within:border-ink hover:border-ink">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-white text-gold-deep">
            {names.length ? (
              <Check aria-hidden="true" className="size-5" />
            ) : (
              <Upload aria-hidden="true" className="size-5" />
            )}
          </span>
          <span className="min-w-0 text-sm">
            <span className="block truncate font-semibold">
              {names.length ? names.join(", ") : "Choose a file or drop it here"}
            </span>
            <span className="block text-muted-foreground">{hint}</span>
          </span>
          <input
            {...props}
            type="file"
            multiple={multiple}
            accept={accept}
            onChange={(change) =>
              setNames(Array.from(change.target.files ?? []).map((file) => file.name))
            }
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </div>
      )}
    </Field>
  );
}

export function NominatePage({ presetCategory }: { presetCategory: string }) {
  const [kind, setKind] = useState<"self" | "other">("other");
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({ ...empty, category: presetCategory });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const card = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<Nomination | null>(null);

  const steps: { name: string; note: string; title: string; needs: Key[] }[] = [
    {
      name: "Founder",
      note: "Who you are nominating",
      title: kind === "self" ? "Tell us about you." : "Who is the founder?",
      needs: ["founder", "email", "country"],
    },
    {
      name: "Business",
      note: "What they have built",
      title: kind === "self" ? "Tell us about your business." : "What have they built?",
      needs: ["company", "category", "story"],
    },
    ...(kind === "other"
      ? [
          {
            name: "You",
            note: "How we reach you",
            title: "And who are you?",
            needs: ["nominator", "nominatorEmail"] as Key[],
          },
        ]
      : []),
    { name: "Review", note: "Check and submit", title: "Check it over.", needs: [] },
  ];
  const current = steps[step];
  const lead =
    current?.name === "Review"
      ? "Make sure everything is right before you submit."
      : current?.name === "You"
        ? "So we can tell you how the nomination is going."
        : "Fields marked * are required.";
  const { settings } = useStore();

  function goTo(target: number) {
    setErrors({});
    setStep(target);
    card.current?.scrollIntoView({ block: "start" });
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found: Partial<Record<Key, string>> = {};
    for (const key of current?.needs ?? [])
      if (!valid(key, values[key])) found[key] = required[key] ?? "Fill this in.";
    setErrors(found);
    if (Object.keys(found).length) {
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    if (step < steps.length - 1) return goTo(step + 1);
    const nomination: Nomination = {
      ref: makeRef("N27"),
      kind,
      founder: values.founder,
      email: values.email,
      phone: values.phone,
      company: values.company,
      website: values.website,
      country: values.country,
      category: values.category,
      story: values.story,
      nominator: values.nominator,
      status: "New",
      at: stamp(),
    };
    addNomination(nomination);
    setDone(nomination);
    card.current?.scrollIntoView({ block: "start" });
  }

  const set = (key: Key) => (value: string) => setValues((before) => ({ ...before, [key]: value }));
  const input = (
    key: Key,
    label: string,
    options: {
      type?: string;
      autoComplete?: string;
      hint?: string;
      wide?: boolean;
      placeholder?: string;
    } = {},
  ) => (
    <Field
      label={label}
      required={key in required}
      error={errors[key]}
      {...(options.hint ? { hint: options.hint } : {})}
      className={options.wide ? "sm:col-span-2" : ""}
    >
      {(props) => (
        <WithIcon Icon={fieldIcons[key] ?? PenLine}>
          <input
            {...props}
            type={options.type ?? "text"}
            autoComplete={options.autoComplete ?? "off"}
            placeholder={options.placeholder}
            value={values[key]}
            onChange={(change) => set(key)(change.target.value)}
            className={`${inputClass} pl-11`}
          />
        </WithIcon>
      )}
    </Field>
  );
  const select = (key: Key, label: string, options: [string, string][]) => (
    <Field label={label} required={key in required} error={errors[key]}>
      {(props) => (
        <WithIcon Icon={fieldIcons[key] ?? PenLine}>
          <select
            {...props}
            value={values[key]}
            onChange={(change) => set(key)(change.target.value)}
            className={`${inputClass} cursor-pointer pl-11`}
          >
            <option value="">Choose one</option>
            {options.map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </WithIcon>
      )}
    </Field>
  );

  const fill = (text: string) =>
    text
      .replaceAll("[Name]", values.founder.trim() || "[Name]")
      .replaceAll(/\[company\]/gi, values.company.trim() || "[company]");

  return (
    <>
      <PageHero
        title="Put a founder forward."
        aside={
          <ul className="flex flex-wrap gap-2 text-xs font-semibold">
            {["12 categories", "Self-nominations welcome", "About 3 minutes"].map((item) => (
              <li
                key={item}
                className="flex items-center gap-1.5 rounded-md border border-white/30 px-3 py-1.5"
              >
                <Check aria-hidden="true" className="size-3.5 text-gold" /> {item}
              </li>
            ))}
          </ul>
        }
      >
        {settings.nominations
          ? "Nominations for Tuzo Awards 2027, our next edition, in Kigali, are open."
          : "Nominations for Tuzo Awards 2027 are closed for now."}
      </PageHero>
      <section className="bg-cream">
        <div ref={card} className="shell scroll-mt-16 py-8 sm:py-14">
          {done ? (
            <div className="mx-auto max-w-3xl overflow-hidden rounded-xl bg-white shadow-[0_20px_50px_oklch(0.235_0.045_265/14%)]">
              <div role="status" className="bg-ink p-6 text-white sm:p-10">
                <span className="flex size-14 items-center justify-center rounded-full bg-gold text-ink">
                  <Check aria-hidden="true" className="size-7" strokeWidth={2.5} />
                </span>
                <h2 className="mt-5 text-2xl leading-tight sm:text-3xl">
                  {done.founder} has been nominated.
                </h2>
                <p className="mt-3 leading-relaxed text-white/80">
                  The Tuzo team will review it and reply by email.
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
                <div className="col-span-2 bg-gold p-5 sm:col-span-1 sm:p-6">
                  <dt className="text-sm">Your reference</dt>
                  <dd className="mt-1 font-display text-xl font-extrabold tabular-nums">
                    {done.ref}
                  </dd>
                </div>
                <div className="bg-white p-5 sm:p-6">
                  <dt className="text-sm text-muted-foreground">Company</dt>
                  <dd className="mt-1 font-semibold">{done.company}</dd>
                </div>
                <div className="bg-white p-5 sm:p-6">
                  <dt className="text-sm text-muted-foreground">Category</dt>
                  <dd className="mt-1 font-semibold">{categoryTitle(done.category)}</dd>
                </div>
              </dl>
              <div className="flex flex-col gap-5 border-t border-border p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <p className="text-muted-foreground">
                  Keep the reference to track the nomination at the bottom of this page.
                </p>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <button
                    type="button"
                    className="btn btn-gold cursor-pointer"
                    onClick={() => {
                      setValues(empty);
                      setDone(null);
                      goTo(0);
                    }}
                  >
                    Nominate another
                  </button>
                  <Link to="/award-process" className="btn btn-line">
                    What happens next
                  </Link>
                </div>
              </div>
            </div>
          ) : !settings.nominations ? (
            <p className="p-8 text-center text-base sm:p-12">Nominations are closed.</p>
          ) : (
            <div className="grid rounded-xl bg-white shadow-[0_20px_50px_oklch(0.235_0.045_265/14%)] lg:grid-cols-[20rem_minmax(0,1fr)]">
              <aside className="order-last flex flex-col rounded-b-xl bg-ink p-6 text-white sm:p-8 lg:order-first lg:rounded-l-xl lg:rounded-br-none">
                <h2 className="hidden text-xl lg:block">Nomination form</h2>
                <ol aria-label="Your progress" className="mt-6 hidden lg:block">
                  {steps.map((item, index) => (
                    <li
                      key={item.name}
                      aria-current={index === step ? "step" : undefined}
                      className="relative flex gap-4 pb-6 last:pb-0"
                    >
                      {index < steps.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className={`absolute bottom-0 left-[1.1875rem] top-10 w-0.5 ${index < step ? "bg-gold" : "bg-ink-line"}`}
                        />
                      ) : null}
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 font-display font-bold ${index < step ? "border-gold bg-gold text-ink" : index === step ? "border-gold text-gold" : "border-ink-line text-white/65"}`}
                      >
                        {index < step ? (
                          <Check aria-hidden="true" className="size-5" strokeWidth={2.5} />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="leading-snug">
                        <span
                          className={`block font-semibold ${index > step ? "text-white/75" : ""}`}
                        >
                          {item.name}
                        </span>
                        <span className="block text-sm text-white/70">{item.note}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="lg:mt-8 lg:border-t lg:border-ink-line lg:pt-7">
                  <p className="font-display font-bold">What the judges look for</p>
                  <ul className="mt-3 space-y-2 text-white/85">
                    {criteria.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-gold" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/award-process"
                    className="mt-4 inline-block font-semibold text-gold underline underline-offset-4"
                  >
                    How winners are chosen
                  </Link>
                </div>
              </aside>
              <div className="flex min-w-0 flex-col">
                <div className="px-5 pt-6 sm:px-10 sm:pt-8 lg:hidden">
                  <Steps names={steps.map((item) => item.name)} current={step} />
                </div>
                <form
                  noValidate={step < steps.length - 1}
                  onSubmit={next}
                  className="flex flex-1 flex-col"
                >
                  <div
                    key={current?.name}
                    className="flex-1 p-5 pt-7 duration-300 animate-in fade-in motion-reduce:animate-none sm:p-10"
                  >
                    <h2 className="text-xl sm:text-2xl">{current?.title}</h2>
                    <p className="mt-1.5 text-muted-foreground">{lead}</p>
                    {step === 0 ? (
                      <fieldset className="mt-6">
                        <legend className="mb-1.5 text-sm font-semibold">
                          Who are you putting forward?
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                          {(
                            [
                              [
                                "other",
                                "Someone else",
                                "A founder you know. We reach out for the rest.",
                              ],
                              [
                                "self",
                                "Myself",
                                "I'm the founder, and I'll fill in my own details.",
                              ],
                            ] as const
                          ).map(([value, title, text]) => (
                            <Choice
                              key={value}
                              selected={kind === value}
                              onSelect={() => setKind(value)}
                              className={`relative flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${kind === value ? "border-ink! bg-cream! ring-ink!" : ""}`}
                            >
                              <span
                                className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${kind === value ? "bg-gold text-ink" : "bg-cream text-gold-deep"}`}
                              >
                                {value === "self" ? (
                                  <UserRound aria-hidden="true" className="size-5" />
                                ) : (
                                  <UsersRound aria-hidden="true" className="size-5" />
                                )}
                              </span>
                              <span className="sm:pr-6">
                                <span className="block font-semibold">{title}</span>
                                <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                                  {text}
                                </span>
                              </span>
                              <span
                                aria-hidden="true"
                                className={`absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border-2 ${kind === value ? "border-ink bg-ink text-gold" : "border-input"}`}
                              >
                                {kind === value ? (
                                  <Check className="size-3" strokeWidth={3.5} />
                                ) : null}
                              </span>
                            </Choice>
                          ))}
                        </div>
                      </fieldset>
                    ) : null}
                    <div className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2">
                      {current?.name === "Founder" ? (
                        <>
                          {input("founder", "Full name", {
                            placeholder:
                              kind === "self" ? "Your full name" : "The founder's full name",
                            wide: true,
                            ...(kind === "self" ? { autoComplete: "name" } : {}),
                          })}
                          {input("email", "Email address", {
                            placeholder: "name@example.com",
                            type: "email",
                            hint:
                              kind === "other"
                                ? "We will invite them here."
                                : "For updates on your nomination.",
                          })}
                          {input("phone", "Phone number (optional)", {
                            type: "tel",
                            placeholder: "+254 700 000 000",
                          })}
                          {select(
                            "country",
                            "Country",
                            Object.entries(countryNames).sort((a, b) => a[1].localeCompare(b[1])),
                          )}
                        </>
                      ) : current?.name === "Business" ? (
                        <>
                          {input("company", "Company or venture", { placeholder: "Business name" })}
                          {input("website", "Website or LinkedIn (optional)", {
                            type: "url",
                            placeholder: "https://",
                          })}
                          <div className="sm:col-span-2">
                            {select(
                              "category",
                              "Award category",
                              categories.map((item) => [item.slug, item.title]),
                            )}
                            {values.category ? (
                              <p className="mt-2.5 rounded-lg border-l-4 border-gold bg-cream px-4 py-3 text-sm leading-relaxed">
                                {
                                  categories.find((item) => item.slug === values.category)
                                    ?.description
                                }
                              </p>
                            ) : null}
                          </div>
                          {kind === "self" ? (
                            <>
                              {input("founded", "Year founded (optional)", { type: "number" })}
                              {input("team", "Number of employees (optional)", { type: "number" })}
                              {input("social", "Social media link (optional)", {
                                type: "url",
                                wide: true,
                              })}
                              <FileBox
                                label="Nominee photo (optional)"
                                hint="For your poster. Less than 2 MB."
                                accept="image/*"
                              />
                              <FileBox
                                label="Supporting documents (optional)"
                                hint="Registration, profile or portfolio."
                                multiple
                              />
                            </>
                          ) : null}
                          <div className="sm:col-span-2">
                            <p className="text-sm font-semibold">Start from a template</p>
                            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                              {templates.map(([Icon, title, text]) => (
                                <button
                                  key={title}
                                  type="button"
                                  onClick={() => {
                                    if (
                                      !values.story.trim() ||
                                      templates.some((item) => fill(item[2]) === values.story) ||
                                      window.confirm("Replace what you have written?")
                                    )
                                      set("story")(fill(text));
                                  }}
                                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-input bg-white px-3.5 py-2.5 text-left font-semibold transition-colors hover:border-ink hover:bg-cream"
                                >
                                  <Icon
                                    aria-hidden="true"
                                    className="size-5 shrink-0 text-gold-deep"
                                  />
                                  {title}
                                </button>
                              ))}
                            </div>
                          </div>
                          <Field
                            required
                            label={
                              kind === "self"
                                ? "What have you built, and who does it serve?"
                                : "Why do they deserve recognition?"
                            }
                            error={errors.story}
                            hint={`${values.story.includes("[") ? "Replace the parts in [brackets] with your own details. " : ""}${values.story.length} of 600 characters`}
                            className="sm:col-span-2"
                          >
                            {(props) => (
                              <textarea
                                {...props}
                                rows={6}
                                maxLength={600}
                                value={values.story}
                                onChange={(change) => set("story")(change.target.value)}
                                className={`${inputClass} h-auto py-3 leading-relaxed`}
                              />
                            )}
                          </Field>
                        </>
                      ) : current?.name === "You" ? (
                        <>
                          {input("nominator", "Your full name", { autoComplete: "name" })}
                          {input("nominatorEmail", "Your email", {
                            type: "email",
                            autoComplete: "email",
                          })}
                        </>
                      ) : (
                        <div className="space-y-4 sm:col-span-2">
                          {(
                            [
                              [
                                0,
                                "Founder",
                                [
                                  ["Name", values.founder],
                                  ["Email", values.email],
                                  ["Phone", values.phone],
                                  ["Country", countryNames[values.country] ?? ""],
                                ],
                              ],
                              [
                                1,
                                "Business",
                                [
                                  ["Company", values.company],
                                  ["Category", categoryTitle(values.category)],
                                  ["Website", values.website],
                                  ["Story", values.story],
                                ],
                              ],
                              ...(kind === "other"
                                ? [
                                    [
                                      2,
                                      "Nominated by",
                                      [
                                        ["Name", values.nominator],
                                        ["Email", values.nominatorEmail],
                                      ],
                                    ],
                                  ]
                                : []),
                            ] as [number, string, [string, string][]][]
                          ).map(([target, title, rows]) => (
                            <section
                              key={title}
                              className="overflow-hidden rounded-xl border border-border"
                            >
                              <div className="flex items-center justify-between gap-4 bg-cream px-4 py-2 sm:px-5">
                                <h3 className="text-base tracking-normal">{title}</h3>
                                <button
                                  type="button"
                                  aria-label={`Edit ${title}`}
                                  onClick={() => goTo(target)}
                                  className="flex min-h-10 cursor-pointer items-center gap-2 font-semibold underline-offset-4 hover:underline"
                                >
                                  <PenLine aria-hidden="true" className="size-4" /> Edit
                                </button>
                              </div>
                              <dl className="divide-y divide-border px-4 sm:px-5">
                                {rows
                                  .filter(([, value]) => value)
                                  .map(([label, value]) => (
                                    <div
                                      key={label}
                                      className="grid gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]"
                                    >
                                      <dt className="text-muted-foreground">{label}</dt>
                                      <dd className="font-medium [overflow-wrap:anywhere]">
                                        {value}
                                      </dd>
                                    </div>
                                  ))}
                              </dl>
                            </section>
                          ))}
                        </div>
                      )}
                    </div>
                    {step === steps.length - 1 ? (
                      <label className="mt-6 flex items-start gap-3">
                        <input
                          type="checkbox"
                          required
                          className="mt-1 size-5 shrink-0 accent-ink"
                        />
                        <span>
                          I accept the{" "}
                          <Link to="/terms-and-conditions" className="underline underline-offset-4">
                            Terms & Conditions
                          </Link>{" "}
                          and{" "}
                          <Link to="/privacy-policy" className="underline underline-offset-4">
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-cream px-5 py-4 sm:px-10 sm:py-5 lg:rounded-br-xl">
                    {step ? (
                      <button
                        type="button"
                        className="btn btn-line cursor-pointer"
                        onClick={() => goTo(step - 1)}
                      >
                        <ArrowLeft aria-hidden="true" className="size-4" /> Back
                      </button>
                    ) : (
                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock aria-hidden="true" className="size-4" /> Takes about 3 minutes
                      </p>
                    )}
                    <button type="submit" className="btn btn-gold cursor-pointer">
                      {step === steps.length - 1 ? "Submit nomination" : "Continue"}{" "}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
      <Section>
        <AfterNomination />
      </Section>
      <Section tone="ink">
        <Journey />
      </Section>
      <Track />
    </>
  );
}
