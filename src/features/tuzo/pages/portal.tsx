import { useMemo, useState } from "react";
import {
  Award,
  CalendarDays,
  Check,
  Copy,
  FileText,
  Heart,
  Inbox,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Ticket,
  Trophy,
  UserRound,
} from "lucide-react";

import { Link } from "@tanstack/react-router";
import { demoNow, portalDaily, VOTING_ENDS, votesByMarket } from "../demo";
import { demoNominee, nominees } from "../nominees";
import { categoryTitle, type Stage } from "../site";
import {
  dailyTotals,
  markPosterMade,
  saveProfile,
  setSignedIn,
  tally,
  useHydrated,
  useStore,
  when,
  type Profile,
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
import { documentKinds } from "../operations";
import { Certificates, Posts } from "./portal-campaign";
import { Ceremony, Documents } from "./portal-event";
import { InboxView, unreadCount } from "./portal-inbox";
import { PosterStudio } from "./posters";
import { VoteGoal } from "./portal-goal";

const items: DashItem[] = [
  { view: "overview", label: "Overview", icon: <LayoutDashboard aria-hidden="true" /> },
  { view: "inbox", label: "Inbox", icon: <Inbox aria-hidden="true" /> },
  {
    view: "supporters",
    label: "Supporters",
    icon: <Heart aria-hidden="true" />,
    group: "Campaign",
  },
  { view: "campaign", label: "Posters", icon: <Megaphone aria-hidden="true" /> },
  { view: "posts", label: "Ready-made posts", icon: <MessageCircle aria-hidden="true" /> },
  { view: "certificates", label: "Certificate and badge", icon: <Award aria-hidden="true" /> },
  {
    view: "documents",
    label: "Judging documents",
    icon: <FileText aria-hidden="true" />,
    group: "Judging and ceremony",
  },
  { view: "ceremony", label: "Ceremony RSVP", icon: <Ticket aria-hidden="true" /> },
  { view: "dates", label: "Key dates", icon: <CalendarDays aria-hidden="true" /> },
  {
    view: "profile",
    label: "My profile",
    icon: <UserRound aria-hidden="true" />,
    group: "Account",
  },
];

const dates = [
  { when: "5 October 2026", what: "Nominees announced", end: "2026-10-05T20:59:59Z" },
  { when: "5 October to 6 December 2026", what: "Public voting", end: "2026-12-06T20:59:59Z" },
  { when: "7 to 11 December 2026", what: "Checks and judging", end: "2026-12-11T20:59:59Z" },
  { when: "12 December 2026", what: "Awards Night, Nairobi", end: "2026-12-12T20:00:00Z" },
];

function Posters() {
  const { profile } = useStore();
  return (
    <PosterStudio
      nominee={{ ...demoNominee, name: profile.name, company: profile.company }}
      photo={profile.photo ?? null}
      onPhoto={(photo) => saveProfile({ ...profile, photo })}
      onDownload={markPosterMade}
    />
  );
}

function ShareLink() {
  const [copied, setCopied] = useState(false);
  const path = `/vote?category=${demoNominee.category}&nominee=${demoNominee.id}`;
  return (
    <div className="rounded-xl bg-gold p-5 sm:p-7">
      <h2 className="text-lg">Your voting link</h2>
      <p className="mt-2">Share it anywhere. It opens your ballot straight away.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-ink cursor-pointer"
          onClick={() => {
            void navigator.clipboard
              .writeText(window.location.origin + path)
              .then(() => setCopied(true));
          }}
        >
          {copied ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
          {copied ? "Link copied" : "Copy link"}
        </button>
        <button
          type="button"
          className="btn cursor-pointer border-ink!"
          onClick={() =>
            window.open(
              `https://wa.me/?text=${encodeURIComponent(`Vote for me at Tuzo Awards 2026: ${window.location.origin}${path}`)}`,
              "_blank",
              "noopener",
            )
          }
        >
          <MessageCircle aria-hidden="true" className="size-4" /> Share on WhatsApp
        </button>
        <Link
          to="/vote"
          search={{ category: demoNominee.category, nominee: demoNominee.id }}
          className="btn underline underline-offset-4"
        >
          See my ballot
        </Link>
      </div>
    </div>
  );
}

function ProfileForm() {
  const { profile: current } = useStore();
  const [profile, setProfile] = useState(current);
  const [saved, setSaved] = useState(false);
  const change = (key: keyof Profile) => (value: string) => {
    setProfile({ ...profile, [key]: value });
    setSaved(false);
  };
  const row = (key: keyof Profile, label: string) => (
    <Field label={label}>
      {(props) => (
        <input
          {...props}
          value={profile[key]}
          onChange={(input) => change(key)(input.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
  return (
    <form
      className="grid max-w-3xl gap-5 dash-card p-5 sm:grid-cols-2 sm:p-8"
      onSubmit={(submit) => {
        submit.preventDefault();
        saveProfile(profile);
        setSaved(true);
      }}
    >
      {row("name", "Name")}
      {row("company", "Company")}
      <div className="sm:col-span-2">{row("website", "Website")}</div>
      <Field label="Your story" className="sm:col-span-2" hint="Shown to voters and judges.">
        {(props) => (
          <textarea
            {...props}
            rows={6}
            value={profile.bio}
            onChange={(input) => change("bio")(input.target.value)}
            className={`${inputClass} h-auto py-3 leading-relaxed`}
          />
        )}
      </Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-gold cursor-pointer">
          Save profile
        </button>
        <p role="status" className="font-medium">
          {saved ? "Profile saved." : ""}
        </p>
      </div>
    </form>
  );
}

function Supporters() {
  const { ballots } = useStore();
  const mine = ballots.filter(
    (ballot) => ballot.nomineeId === demoNominee.id && ballot.status === "Paid",
  );
  return (
    <Table head={["Supporter", "Votes", "Paid with", "Date"]} empty={!mine.length}>
      {mine.map((ballot) => (
        <tr key={ballot.ref} className="tabular-nums">
          <td className="font-semibold">{ballot.voter}</td>
          <td>{ballot.votes}</td>
          <td>{ballot.method}</td>
          <td>{when(ballot.at)}</td>
        </tr>
      ))}
    </Table>
  );
}

/** Appears once the Tuzo team publishes the winners. */
function Result() {
  const { published, winners } = useStore();
  if (!published) return null;
  const won = Object.entries(winners).find(([, id]) => id === demoNominee.id);
  const [slug = "", stage = ""] = won?.[0].split("|") ?? [];
  return (
    <section className="flex items-center gap-4 rounded-xl bg-gold p-5 sm:gap-6 sm:p-7">
      <Trophy aria-hidden="true" className="size-10 shrink-0 sm:size-12" strokeWidth={1.5} />
      <div>
        <h2 className="text-xl">{won ? "You won." : "The winners have been announced."}</h2>
        <p className="mt-1">
          {won
            ? `${categoryTitle(slug)}, ${stage as Stage}. Congratulations from everyone at Tuzo.`
            : "Thank you for being part of the Tuzo Awards 2026."}{" "}
          <Link to="/previous-winners" className="font-semibold underline underline-offset-4">
            See the winners
          </Link>
        </p>
      </div>
    </section>
  );
}

function Overview() {
  const { ballots, posterMade, profile, documents, rsvp } = useStore();
  const votes = useMemo(() => tally(ballots), [ballots]);
  const mine = votes.get(demoNominee.id) ?? 0;
  const rivals = nominees.filter(
    (item) => item.category === demoNominee.category && item.stage === demoNominee.stage,
  );
  const place = 1 + rivals.filter((item) => (votes.get(item.id) ?? 0) > mine).length;
  const daily = dailyTotals(
    portalDaily,
    ballots.filter((ballot) => ballot.nomineeId === demoNominee.id),
  );
  const week = (end?: number) =>
    daily.slice(end === undefined ? -7 : -14, end).reduce((sum, day) => sum + day.value, 0);
  const days = Math.max(0, Math.ceil((VOTING_ENDS - demoNow()) / 86_400_000));
  const tasks = [
    { label: "Finish your story", view: "profile", done: profile.bio.trim().length >= 40 },
    { label: "Make your posters", view: "campaign", done: posterMade },
    {
      label: "Upload your judging documents",
      view: "documents",
      done: documentKinds.every((kind) => !kind.required || documents[kind.id]),
    },
    { label: "Reply to your invitation", view: "ceremony", done: !!rsvp },
  ];
  return (
    <div className="space-y-5 sm:space-y-6">
      <Result />
      <DashBanner
        title={`You're number ${place} in ${categoryTitle(demoNominee.category)}.`}
        text={
          days
            ? `${days} ${days === 1 ? "day" : "days"} of voting left. A post today is the quickest way to bring in votes.`
            : "Voting has closed. The winners are announced at the ceremony in Nairobi."
        }
      >
        <Link to="/portal" search={{ view: "posts" }} className="btn btn-gold">
          Write a post
        </Link>
        <Link to="/portal" search={{ view: "documents" }} className="btn btn-line-light">
          Judging documents
        </Link>
      </DashBanner>
      <div className="grid grid-cols-1 gap-3 min-[22rem]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Kpi
          label="Votes"
          Icon={Heart}
          value={mine.toLocaleString("en")}
          note={`${categoryTitle(demoNominee.category)}, ${demoNominee.stage}`}
        />
        <Kpi
          label="Current place"
          Icon={Trophy}
          value={`${place} of ${rivals.length}`}
          note="In your category"
        />
        <Kpi
          label="Last 7 days"
          Icon={Megaphone}
          value={week().toLocaleString("en")}
          note={`${week(-7).toLocaleString("en")} the week before`}
        />
        <Kpi
          label="Voting closes"
          Icon={CalendarDays}
          value={`${days} days`}
          note="6 December, midnight"
        />
      </div>
      <VoteGoal votes={mine} days={days} />
      <div className="grid items-start gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5 sm:space-y-6">
          <TrendChart title="Votes a day" note="Last four weeks" unit="votes" rows={daily} />
          <BarList
            title="Where your votes come from"
            note="Votes by country"
            rows={votesByMarket(mine)}
          />
        </div>
        <div className="space-y-5 sm:space-y-6">
          <ShareLink />
          <div className="rounded-xl bg-ink p-5 text-white sm:p-7">
            <h2 className="text-lg">Before the ceremony</h2>
            <ul className="mt-3 divide-y divide-ink-line">
              {tasks.map((task) => (
                <li key={task.view}>
                  <Link
                    to="/portal"
                    search={{ view: task.view }}
                    className="flex items-center justify-between gap-4 py-3.5 font-semibold hover:text-gold"
                  >
                    {task.label}
                    {task.done ? (
                      <span className="flex items-center gap-1.5 text-sm text-gold">
                        <Check aria-hidden="true" className="size-4" /> Done
                      </span>
                    ) : (
                      <span aria-hidden="true">→</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

const leads: Record<string, string> = {
  overview: "Here's how your nomination is doing.",
  inbox: "News from Tuzo, and a direct line to the team.",
  supporters: "Everyone who has voted for you recently.",
  campaign: "Announce your nomination, or ask people to vote.",
  posts: "Captions with your voting link already in them.",
  certificates: "Show that you're an official nominee.",
  documents: "What the judges read before they score you.",
  ceremony: "Tell us if you're coming and get your entry pass.",
  profile: "What voters and judges see.",
  dates: "From the first vote to the awards night.",
};

export function PortalPage({ view, onOpen }: { view: string; onOpen: () => void }) {
  const { signedIn, profile, ...store } = useStore();
  const ready = useHydrated();
  if (!ready) return <div className="min-h-svh bg-ink" />;
  if (!signedIn.portal)
    return (
      <SignIn
        title="Nominee portal"
        heading="Your nomination, in your hands."
        email="amani@shambacoldchain.example"
        onOpen={() => {
          setSignedIn("portal", true);
          onOpen();
        }}
      >
        See your progress, build your campaign and keep your profile up to date.
      </SignIn>
    );

  const title =
    {
      inbox: "Inbox",
      supporters: "Supporters",
      campaign: "Posters",
      posts: "Ready-made posts",
      certificates: "Certificate and badge",
      documents: "Judging documents",
      ceremony: "Ceremony RSVP",
      profile: "My profile",
      dates: "Key dates",
    }[view] ?? `Good morning, ${profile.name.split(" ")[0]}`;
  const currentDate = dates.findIndex((date) => demoNow() < Date.parse(date.end));

  return (
    <DashShell
      to="/portal"
      name="Nominee portal"
      user={profile.name}
      role={profile.company}
      lead={leads[view || "overview"] ?? ""}
      items={items.map((item) =>
        item.view === "inbox" ? { ...item, badge: unreadCount(store) } : item,
      )}
      tabs={{ overview: "Overview", inbox: "Inbox", campaign: "Posters", ceremony: "Ceremony" }}
      view={view || "overview"}
      title={title}
      onSignOut={() => setSignedIn("portal", false)}
    >
      {view === "campaign" ? (
        <div className="space-y-6">
          <Posters />
          <ShareLink />
        </div>
      ) : view === "inbox" ? (
        <InboxView />
      ) : view === "posts" ? (
        <Posts />
      ) : view === "certificates" ? (
        <Certificates />
      ) : view === "documents" ? (
        <Documents />
      ) : view === "ceremony" ? (
        <Ceremony />
      ) : view === "supporters" ? (
        <Supporters />
      ) : view === "profile" ? (
        <ProfileForm />
      ) : view === "dates" ? (
        <ol className="max-w-3xl overflow-hidden dash-card">
          {dates.map((date, index) => {
            const status = index < currentDate ? "Done" : index === currentDate ? "Now" : "Next";
            return (
              <li
                key={date.what}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5 last:border-b-0"
              >
                <span>
                  <span className="block font-display text-base font-bold">{date.what}</span>
                  <span className="text-muted-foreground">{date.when}</span>
                </span>
                <Tag tone={status === "Now" ? "gold" : status === "Done" ? "green" : "plain"}>
                  {status}
                </Tag>
              </li>
            );
          })}
        </ol>
      ) : (
        <Overview />
      )}
    </DashShell>
  );
}
