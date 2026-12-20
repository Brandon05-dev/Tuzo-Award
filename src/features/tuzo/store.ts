/**
 * Demo data layer. It opens on the sample data in `demo.ts` and saves changes in this browser's
 * localStorage: no payment is taken and nothing is sent anywhere. Replace the functions here with
 * API calls to go live; no screen touches storage directly.
 */
import { useSyncExternalStore } from "react";

import {
  baseVotes,
  demoNow,
  sampleBallots,
  sampleNominations,
  sampleOrders,
  DEMO_START,
} from "./demo";
import { demoNominee } from "./nominees";
import {
  sampleAnnouncements,
  sampleJudges,
  sampleLog,
  samplePromos,
  sampleScores,
  sampleSponsors,
  sampleSupport,
  sampleTeam,
  scoreKey,
  unusualBallots,
} from "./operations";

export type Order = {
  ref: string;
  name: string;
  email: string;
  phone: string;
  ticket: string;
  qty: number;
  total: number;
  method: string;
  at: string;
  checkedIn: boolean;
  refunded?: boolean;
  promo?: string;
  /** Dietary and travel needs, from a nominee's RSVP. */
  note?: string;
};
export type Ballot = {
  ref: string;
  nomineeId: string;
  votes: number;
  /** Value in KES, for totals. */
  amount: number;
  /** What the voter paid, in their own currency. Empty when that was KES. */
  total: string;
  voter: string;
  method: string;
  status: "Paid" | "Pending" | "Failed" | "Voided";
  at: string;
  /** Already part of the opening tally in `demo.ts`. */
  counted?: boolean;
};
export type NominationStatus = "New" | "Needs info" | "Approved" | "Declined";
export type Nomination = {
  ref: string;
  kind: "self" | "other";
  founder: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  country: string;
  category: string;
  story: string;
  nominator: string;
  status: NominationStatus;
  at: string;
};
export type Message = { name: string; email: string; topic: string; text: string; at: string };
export type Settings = { voting: boolean; nominations: boolean; sales: Record<string, boolean> };
export type Profile = {
  name: string;
  company: string;
  website: string;
  bio: string;
  /** Data URL of the nominee's own picture. */
  photo?: string;
};
export type Upload = { file: string; size: number; at: string };
export type Rsvp = {
  ref: string;
  attending: boolean;
  guests: string[];
  diet: string;
  access: string;
  from: string;
  arrives: string;
  hotel: boolean;
  pickup: boolean;
};
export type Audience = "All nominees" | "Voters" | "Ticket holders";
export type Announcement = {
  id: string;
  audience: Audience;
  channels: string[];
  subject: string;
  text: string;
  at: string;
  by: string;
};
export type Reply = { from: "nominee" | "team"; text: string; at: string };
export type Judge = { id: string; name: string; role: string; categories: string[] };
export type Score = { marks: number[]; note: string };
export type Role = "Owner" | "Programme manager" | "Finance" | "Door team";
export type Member = { id: string; name: string; email: string; role: Role };
export type LogEntry = { at: string; by: string; text: string };
export type Sponsor = {
  id: string;
  name: string;
  tier: string;
  contact: string;
  value: number;
  paid: number;
  /** A small image as a data URL, or empty. */
  logo: string;
  benefits: { label: string; done: boolean }[];
};
export type Promo = {
  code: string;
  percent: number;
  minQty: number;
  limit: number;
  active: boolean;
};
export type State = {
  documents: Record<string, Upload>;
  rsvp: Rsvp | null;
  goal: number;
  milestoneSeen: number;
  readIds: string[];
  support: Reply[];
  supportSeen: number;
  announcements: Announcement[];
  judges: Judge[];
  scores: Record<string, Score>;
  /** How much of the final score comes from judges, out of 100. */
  judgeShare: number;
  winners: Record<string, string>;
  published: boolean;
  clearedFlags: string[];
  team: Member[];
  actingAs: string;
  log: LogEntry[];
  sponsors: Sponsor[];
  seating: Record<string, number>;
  promos: Promo[];
  orders: Order[];
  ballots: Ballot[];
  nominations: Nomination[];
  messages: Message[];
  settings: Settings;
  profile: Profile;
  posterMade: boolean;
  signedIn: { admin: boolean; portal: boolean };
};

const KEY = "tuzo-demo-v1";

const seed: State = {
  orders: sampleOrders,
  ballots: [...sampleBallots, ...unusualBallots],
  nominations: sampleNominations,
  messages: [
    {
      name: "Halima Yusuf",
      email: "halima@example.com",
      topic: "Partnerships",
      text: "We would like to sponsor the funder hour. Could you share the partner pack?",
      at: new Date(DEMO_START - 5_400_000).toISOString(),
    },
    {
      name: "Brian Mutua",
      email: "brian@example.com",
      topic: "Tickets",
      text: "We are a team of twelve. Is there a group rate for VIP?",
      at: new Date(DEMO_START - 93_600_000).toISOString(),
    },
  ],
  settings: {
    voting: true,
    nominations: true,
    sales: { Regular: true, VIP: true, VVIP: true },
  },
  profile: {
    name: demoNominee.name,
    company: demoNominee.company,
    website: "https://shambacoldchain.example",
    bio: "Shamba Cold Chain rents solar cold rooms by the crate to smallholder farmers in Bungoma and Trans Nzoia. We have kept 1,900 tonnes of vegetables out of the waste heap since 2023.",
  },
  posterMade: false,
  documents: {
    deck: {
      file: "Shamba-Cold-Chain-deck.pdf",
      size: 2_480_000,
      at: new Date(DEMO_START - 90_000_000).toISOString(),
    },
  },
  rsvp: null,
  goal: 3000,
  milestoneSeen: 2500,
  readIds: ["a1"],
  support: sampleSupport,
  supportSeen: sampleSupport.length,
  announcements: sampleAnnouncements,
  judges: sampleJudges,
  scores: sampleScores,
  judgeShare: 60,
  winners: {},
  published: false,
  clearedFlags: [],
  team: sampleTeam,
  actingAs: "m1",
  log: sampleLog,
  sponsors: sampleSponsors,
  seating: {},
  promos: samplePromos,
  signedIn: { admin: false, portal: false },
};

let state: State | null = null;
let version: string | undefined;

/** A short fingerprint of the sample data: it changes whenever the sample data does. */
function dataVersion() {
  if (version) return version;
  const text = JSON.stringify(seed);
  let hash = 5381;
  for (let index = 0; index < text.length; index++) hash = (hash * 33 + text.charCodeAt(index)) | 0;
  version = (hash >>> 0).toString(36);
  return version;
}

/** Clears this browser's saved demo changes, for when an old save stops a page loading. */
export function clearSavedDemo() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Private browsing: nothing was saved.
  }
  state = null;
}
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    const saved = localStorage.getItem(KEY);
    const parsed = saved ? (JSON.parse(saved) as Partial<State> & { data?: string }) : null;
    // Saves from an older version of the sample data can point at nominees, tiers or categories
    // that no longer exist, so they are dropped and the demo starts fresh.
    if (parsed?.data === dataVersion()) {
      delete parsed.data;
      state = { ...seed, ...parsed };
    } else {
      state = seed;
    }
  } catch {
    state = seed;
  }
  return state;
}

/** Saves a change. Pass `note` for anything staff should see in the activity log. */
function write(change: Partial<State>, note?: string) {
  const now = read();
  const by = now.team.find((member) => member.id === now.actingAs)?.name ?? "Demo Admin";
  const log = note ? [{ at: stamp(), by, text: note }, ...now.log].slice(0, 200) : now.log;
  state = { ...now, log, ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, data: dataVersion() }));
  } catch {
    // Private browsing: keep working in memory.
  }
  listeners.forEach((listener) => listener());
}

// Keeps two open tabs in step, so a vote in one shows up on the admin screen in the other.
function onStorage(event: StorageEvent) {
  if (event.key !== KEY) return;
  state = null;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
};

export const useStore = () => useSyncExternalStore(subscribe, read, () => seed);
/** False on the server and during hydration, when saved changes are not readable yet. */
export const useHydrated = () =>
  useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

/** Every nominee's current votes: the opening tally plus ballots cast in the demo. */
export function tally(ballots: Ballot[]) {
  const votes = new Map(baseVotes);
  for (const ballot of ballots)
    votes.set(ballot.nomineeId, (votes.get(ballot.nomineeId) ?? 0) + tallyChange(ballot));
  return votes;
}

/** What a ballot does to the opening tally: new paid votes add, voided opening votes come off. */
const tallyChange = (ballot: Ballot) =>
  ballot.counted
    ? ballot.status === "Voided"
      ? -ballot.votes
      : 0
    : ballot.status === "Paid"
      ? ballot.votes
      : 0;

/** Brings a daily chart up to date with ballots cast or voided in the demo. */
export function dailyTotals(rows: { label: string; value: number }[], ballots: Ballot[]) {
  const change = new Map<string, number>();
  const today = rows.at(-1)?.label ?? "";
  for (const ballot of ballots) {
    const label = ballot.counted
      ? new Date(ballot.at).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          timeZone: "Africa/Nairobi",
        })
      : today;
    change.set(label, (change.get(label) ?? 0) + tallyChange(ballot));
  }
  return rows.map((row) => ({ ...row, value: row.value + (change.get(row.label) ?? 0) }));
}

/** Orders that still stand. Refunded ones keep their record but lose their seat. */
export const liveOrders = (orders: Order[]) => orders.filter((order) => !order.refunded);
/** Live orders that were bought, leaving out nominees' complimentary passes. */
export const soldOrders = (orders: Order[]) =>
  liveOrders(orders).filter((order) => order.method !== "Invitation");

export const stamp = () => new Date(demoNow()).toISOString();
export const makeRef = (prefix: string) =>
  `${prefix}-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;

export const addOrder = (order: Order) => write({ orders: [order, ...read().orders] });
export const addBallot = (ballot: Ballot) => write({ ballots: [ballot, ...read().ballots] });
export const addNomination = (nomination: Nomination) =>
  write({ nominations: [nomination, ...read().nominations] });
export const addMessage = (message: Message) => write({ messages: [message, ...read().messages] });
export const setNominationStatus = (ref: string, status: NominationStatus) =>
  write(
    {
      nominations: read().nominations.map((item) =>
        item.ref === ref ? { ...item, status } : item,
      ),
    },
    `Marked the nomination of ${read().nominations.find((item) => item.ref === ref)?.founder} as ${status.toLowerCase()}`,
  );
export const toggleCheckIn = (ref: string) => {
  const order = read().orders.find((item) => item.ref === ref);
  write(
    {
      orders: read().orders.map((item) =>
        item.ref === ref ? { ...item, checkedIn: !item.checkedIn } : item,
      ),
    },
    `${order?.checkedIn ? "Undid check-in for" : "Checked in"} ${order?.name}`,
  );
};
export const saveSettings = (change: Partial<Settings>) =>
  write({ settings: { ...read().settings, ...change } }, "Changed the programme settings");
export const saveProfile = (profile: Profile) => write({ profile });
export const markPosterMade = () => write({ posterMade: true });
export const setSignedIn = (area: "admin" | "portal", value: boolean) =>
  write({ signedIn: { ...read().signedIn, [area]: value } });

/* Nominee portal */

export const saveDocument = (kind: string, upload: Upload | null) => {
  const documents = { ...read().documents };
  if (upload) documents[kind] = upload;
  else delete documents[kind];
  write({ documents });
};

/** Saves the RSVP and keeps the nominee's pass on the guest list in step with it. */
export const saveRsvp = (rsvp: Rsvp) => {
  const { orders, seating, profile } = read();
  const old = orders.find((order) => order.ref === rsvp.ref);
  const others = orders.filter((order) => order.ref !== rsvp.ref);
  const pass: Order = {
    ref: rsvp.ref,
    name: profile.name,
    email: "amani@shambacoldchain.example",
    phone: "",
    ticket: "Nominee",
    qty: 1 + rsvp.guests.length,
    total: 0,
    method: "Invitation",
    at: old?.at ?? stamp(),
    checkedIn: old?.checkedIn ?? false,
    note: [
      rsvp.diet === "No special diet" ? "" : rsvp.diet,
      rsvp.access,
      rsvp.pickup ? "Airport pickup" : "",
    ]
      .filter(Boolean)
      .join(", "),
  };
  const seats = { ...seating };
  // A bigger or cancelled party gives up its table, which may no longer fit it.
  if (!rsvp.attending || old?.qty !== pass.qty) delete seats[rsvp.ref];
  write({ rsvp, orders: rsvp.attending ? [pass, ...others] : others, seating: seats });
};
export const saveGoal = (goal: number) => write({ goal });
export const seeMilestone = (milestoneSeen: number) => write({ milestoneSeen });
export const markRead = (id: string) => {
  if (!read().readIds.includes(id)) write({ readIds: [...read().readIds, id] });
};
export const seeSupport = () => {
  if (read().supportSeen !== read().support.length) write({ supportSeen: read().support.length });
};
export const sendSupport = (from: Reply["from"], text: string) =>
  write(
    { support: [...read().support, { from, text, at: stamp() }] },
    from === "team" ? `Replied to ${read().profile.name}` : undefined,
  );

/* Admin */

export const saveJudge = (judge: Judge) => {
  const known = read().judges.some((item) => item.id === judge.id);
  write(
    {
      judges: known
        ? read().judges.map((item) => (item.id === judge.id ? judge : item))
        : [...read().judges, judge],
    },
    known ? `Changed the categories ${judge.name} judges` : `Added ${judge.name} as a judge`,
  );
};
export const saveScore = (judge: Judge, nominee: { id: string; name: string }, score: Score) =>
  write(
    { scores: { ...read().scores, [scoreKey(judge.id, nominee.id)]: score } },
    `Saved ${judge.name}'s score for ${nominee.name}`,
  );
export const setJudgeShare = (judgeShare: number) => write({ judgeShare });
export const setWinners = (winners: Record<string, string>) => write({ winners });
export const setPublished = (published: boolean) =>
  write({ published }, published ? "Published the winners" : "Made the winners private again");
export const reviewFlag = (
  flag: { id: string; kind: string; ballots: Ballot[]; votes: number },
  state: "Approved" | "Voided" | "To check",
) => {
  const refs = new Set(flag.ballots.map((ballot) => ballot.ref));
  const cleared = read().clearedFlags.filter((id) => id !== flag.id);
  write(
    {
      ballots: read().ballots.map((ballot) =>
        refs.has(ballot.ref)
          ? { ...ballot, status: state === "Voided" ? "Voided" : "Paid" }
          : ballot,
      ),
      clearedFlags: state === "Approved" ? [...cleared, flag.id] : cleared,
    },
    `${state === "To check" ? "Reopened" : state} ${flag.votes} votes: ${flag.kind.toLowerCase()}`,
  );
};
export const sendAnnouncement = (message: Omit<Announcement, "id" | "at" | "by">) => {
  const { team, actingAs, announcements } = read();
  const by = team.find((member) => member.id === actingAs)?.name ?? "";
  write(
    { announcements: [{ ...message, id: makeRef("A"), at: stamp(), by }, ...announcements] },
    `Sent “${message.subject}” to ${message.audience.toLowerCase()}`,
  );
};
export const saveMember = (member: Member) => {
  const known = read().team.some((item) => item.id === member.id);
  write(
    {
      team: known
        ? read().team.map((item) => (item.id === member.id ? member : item))
        : [...read().team, member],
    },
    `Gave ${member.name} the ${member.role} role`,
  );
};
export const removeMember = (member: Member) =>
  write(
    { team: read().team.filter((item) => item.id !== member.id) },
    `Removed ${member.name} from the team`,
  );
export const actAs = (actingAs: string) => write({ actingAs });
export const saveSponsor = (sponsor: Sponsor, note: string) => {
  const known = read().sponsors.some((item) => item.id === sponsor.id);
  write(
    {
      sponsors: known
        ? read().sponsors.map((item) => (item.id === sponsor.id ? sponsor : item))
        : [...read().sponsors, sponsor],
    },
    note,
  );
};
export const saveSeating = (seating: Record<string, number>, note: string) =>
  write({ seating }, note);
export const refundOrder = (ref: string) => {
  const seating = { ...read().seating };
  delete seating[ref];
  const order = read().orders.find((item) => item.ref === ref);
  write(
    {
      orders: read().orders.map((item) => (item.ref === ref ? { ...item, refunded: true } : item)),
      seating,
    },
    `Refunded ${order?.name}, ${ref}`,
  );
};
export const savePromo = (promo: Promo) => {
  const known = read().promos.some((item) => item.code === promo.code);
  write(
    {
      promos: known
        ? read().promos.map((item) => (item.code === promo.code ? promo : item))
        : [promo, ...read().promos],
    },
    `${known ? (promo.active ? "Turned on" : "Turned off") : "Created"} promo code ${promo.code}`,
  );
};
export const resetDemo = () => write({ ...seed, signedIn: read().signedIn });

export const money = (amount: number, currency = "KES") =>
  `${currency} ${amount.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`;
export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Nairobi",
  });
