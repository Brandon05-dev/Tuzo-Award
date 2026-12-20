/**
 * Sample data and rules for the judging, event and team tools. Like `demo.ts`, every person, sponsor
 * and score here is invented. Suspicious votes are only ever attached to the invented nominee.
 */
import { baseVotes, DEMO_START } from "./demo";
import { demoNominee, nominees } from "./nominees";
import { categories, type Nominee, type Stage } from "./site";
import type {
  Announcement,
  Ballot,
  Judge,
  LogEntry,
  Member,
  Order,
  Promo,
  Reply,
  Role,
  Score,
  Sponsor,
} from "./store";

const ago = (minutes: number) => new Date(DEMO_START - minutes * 60_000).toISOString();

/* Judging */

/** What the judges score. */
export const criteria = [
  "Impact",
  "Originality",
  "Growth",
  "Leadership",
  "Customers",
  "Staying power",
];

const slugs = categories.map((category) => category.slug);
export const sampleJudges: Judge[] = [
  { id: "j1", name: "Dr. Wairimu Kendi", role: "Venture partner", categories: slugs },
  {
    id: "j2",
    name: "Chanda Mubanga",
    role: "Agribusiness investor",
    categories: ["agriculture-food", "climate-environment"],
  },
  {
    id: "j3",
    name: "Sipho Radebe",
    role: "Retail founder",
    categories: ["retail-commerce", "fashion-beauty"],
  },
];

export const scoreKey = (judge: string, nominee: string) => `${judge}|${nominee}`;
export const awardKey = (category: string, stage: Stage) => `${category}|${stage}`;

const field = (category: string, stage: Stage, votes: Map<string, number>) =>
  nominees
    .filter((item) => item.category === category && item.stage === stage)
    .sort((a, b) => (votes.get(b.id) ?? 0) - (votes.get(a.id) ?? 0))
    .slice(0, 5);

/** Only the invented nominee's category opens with scores, so judging can be shown part-way. */
export const sampleScores: Record<string, Score> = Object.fromEntries(
  field(demoNominee.category, demoNominee.stage, baseVotes).flatMap((nominee, place) =>
    ["j1", "j2"]
      .filter((judge) => judge === "j1" || place < 3)
      .map((judge, seat) => [
        scoreKey(judge, nominee.id),
        {
          marks: criteria.map((_, index) => 6 + ((place * 7 + seat * 3 + index * 5) % 4)),
          note: "",
        },
      ]),
  ),
);

export type Ranked = {
  nominee: Nominee;
  votes: number;
  /** Average of the judges' scores out of 100, or null before anyone scores. */
  panel: number | null;
  judges: number;
  publicScore: number;
  combined: number | null;
};

/** The five nominees with most votes in an award, ordered by judges and public vote together. */
export function ranking(
  category: string,
  stage: Stage,
  votes: Map<string, number>,
  scores: Record<string, Score>,
  judgeShare: number,
): Ranked[] {
  const shortlist = field(category, stage, votes);
  const top = Math.max(1, votes.get(shortlist[0]?.id ?? "") ?? 0);
  return shortlist
    .map((nominee) => {
      const marks = Object.entries(scores)
        .filter(([key]) => key.endsWith(`|${nominee.id}`))
        .map(([, score]) => scoreOf(score.marks));
      const panel = marks.length ? marks.reduce((sum, mark) => sum + mark, 0) / marks.length : null;
      const count = votes.get(nominee.id) ?? 0;
      const publicScore = (count / top) * 100;
      return {
        nominee,
        votes: count,
        panel,
        judges: marks.length,
        publicScore,
        combined:
          panel === null ? null : (panel * judgeShare + publicScore * (100 - judgeShare)) / 100,
      };
    })
    .sort((a, b) => (b.combined ?? -1) - (a.combined ?? -1) || b.votes - a.votes);
}

/** Eight marks out of ten, as one score out of 100. */
export const scoreOf = (marks: number[]) =>
  (marks.reduce((sum, mark) => sum + mark, 0) / Math.max(1, marks.length)) * 10;

/* Vote checks */

const unusual = (
  prefix: string,
  count: number,
  votes: number,
  start: number,
  gap: number,
  payer: (index: number) => string,
  method: string,
): Ballot[] =>
  Array.from({ length: count }, (_, index) => ({
    ref: `V26-${prefix}${String(index + 1).padStart(2, "0")}`,
    nomineeId: demoNominee.id,
    votes,
    amount: votes * 30,
    total: "",
    voter: payer(index),
    method,
    status: "Paid" as const,
    at: ago(start - index * gap),
    counted: true,
  }));

export const unusualBallots: Ballot[] = [
  ...unusual("K7PX", 6, 10, 2 * 1440 - 60, 4, () => "+254 7•• ••• 418", "M-Pesa"),
  ...unusual("M3TD", 5, 10, 3 * 1440 + 200, 7, () => "Card •••• 2207", "Card"),
  ...unusual(
    "R9WS",
    9,
    5,
    4 * 1440 - 100,
    0.5,
    (index) => `+256 7•• ••• ${231 + index * 37}`,
    "Airtel Money",
  ),
].sort((a, b) => b.at.localeCompare(a.at));

export type VoteFlag = {
  id: string;
  kind: "Repeated payments" | "Sudden spike";
  reason: string;
  nomineeId: string;
  ballots: Ballot[];
  votes: number;
  state: "To check" | "Approved" | "Voided";
};

/** Looks for one payer paying five or more times in an hour, or eight payments in ten minutes. */
export function findFlags(ballots: Ballot[], cleared: string[]): VoteFlag[] {
  const groups = new Map<string, Ballot[]>();
  const usable = ballots
    .filter((ballot) => ballot.status === "Paid" || ballot.status === "Voided")
    .sort((a, b) => a.at.localeCompare(b.at));
  const add = (key: string, ballot: Ballot) =>
    groups.set(key, [...(groups.get(key) ?? []), ballot]);
  for (const ballot of usable) {
    add(`n|${ballot.nomineeId}`, ballot);
    add(`p|${ballot.nomineeId}|${ballot.voter}`, ballot);
  }
  const flags: VoteFlag[] = [];
  for (const [key, list] of groups) {
    const payer = key.startsWith("p|");
    const need = payer ? 5 : 8;
    const span = (payer ? 60 : 10) * 60_000;
    const hits = new Set<Ballot>();
    for (let first = 0; first + need <= list.length; first++) {
      const run = list.slice(first, first + need);
      if (Date.parse(run.at(-1)!.at) - Date.parse(run[0]!.at) <= span)
        run.forEach((ballot) => hits.add(ballot));
    }
    const found = [...hits];
    // A burst from a single payer is already listed as repeated payments.
    if (!found.length || (!payer && new Set(found.map((item) => item.voter)).size < 3)) continue;
    const minutes = Math.max(
      1,
      Math.round((Date.parse(found.at(-1)!.at) - Date.parse(found[0]!.at)) / 60_000),
    );
    const id = `${key}|${found[0]!.ref}|${found.length}`;
    flags.push({
      id,
      kind: payer ? "Repeated payments" : "Sudden spike",
      reason: payer
        ? `${found[0]!.voter} paid ${found.length} times in ${minutes} minutes`
        : `${found.length} payments in ${minutes} minutes from different payers`,
      nomineeId: found[0]!.nomineeId,
      ballots: found,
      votes: found.reduce((sum, item) => sum + item.votes, 0),
      state: found.every((item) => item.status === "Voided")
        ? "Voided"
        : cleared.includes(id)
          ? "Approved"
          : "To check",
    });
  }
  return flags.sort((a, b) => b.ballots.at(-1)!.at.localeCompare(a.ballots.at(-1)!.at));
}

/* Messages */

export const sampleAnnouncements: Announcement[] = [
  {
    id: "a2",
    audience: "All nominees",
    channels: ["Email", "WhatsApp"],
    subject: "Three days of voting left",
    text: "Hello {name},\n\nVoting closes on 6 December at midnight. Share your voting link once a day until then.\n\nThe Tuzo team",
    at: ago(150),
    by: "Njeri Mathenge",
  },
  {
    id: "a1",
    audience: "All nominees",
    channels: ["Email"],
    subject: "Please upload your judging documents",
    text: "Hello {name},\n\nThe judges start reading on 7 December. Please upload your pitch deck, financials and proof of impact before then.\n\nThe Tuzo team",
    at: ago(2 * 1440),
    by: "Njeri Mathenge",
  },
];

export const templates = [
  {
    name: "Voting closes soon",
    subject: "Last chance to vote",
    text: "Hello {name},\n\nVoting closes on 6 December at midnight. Thank you for backing Africa's young entrepreneurs.\n\nThe Tuzo team",
  },
  {
    name: "Ceremony details",
    subject: "See you at Tuzo Awards Night",
    text: "Hello {name},\n\nTuzo Awards Night 2026 is on 12 December at Kilele Hall, from 5:00 PM to 11:00 PM. Please bring your entry pass.\n\nThe Tuzo team",
  },
  {
    name: "Documents reminder",
    subject: "Your judging documents",
    text: "Hello {name},\n\nJudging starts on 7 December. Please check that your pitch deck, financials and proof of impact are uploaded in your portal.\n\nThe Tuzo team",
  },
  {
    name: "Thank you",
    subject: "Thank you from Tuzo",
    text: "Hello {name},\n\nThank you for being part of the Tuzo Awards 2026. We hope to see you in Kigali in 2027.\n\nThe Tuzo team",
  },
];

export const sampleSupport: Reply[] = [
  {
    from: "nominee",
    text: "Hello, can I bring my co-founder to the ceremony?",
    at: ago(26 * 60),
  },
  {
    from: "team",
    text: "Hello Amani, yes. Add them as a guest on your ceremony page and your pass will admit both of you.",
    at: ago(24 * 60),
  },
];

/* Team */

export const roles: Record<Role, { text: string; views: string[] | "all" }> = {
  Owner: { text: "Everything, including the team and settings", views: "all" },
  "Programme manager": {
    text: "Nominations, voting, judging, winners and announcements",
    views: [
      "overview",
      "nominations",
      "nominees",
      "judging",
      "winners",
      "votes",
      "checks",
      "messages",
      "announcements",
    ],
  },
  Finance: {
    text: "Payments, refunds, promo codes, sponsors and reports",
    views: ["overview", "payments", "promos", "sponsors", "reports"],
  },
  "Door team": { text: "Ticket check-in and seating", views: ["tickets", "seating"] },
};

export const sampleTeam: Member[] = [
  { id: "m1", name: "Demo Admin", email: "admin@tuzo.example", role: "Owner" },
  { id: "m2", name: "Njeri Mathenge", email: "njeri@tuzo.example", role: "Programme manager" },
  { id: "m3", name: "Kelvin Oduya", email: "kelvin@tuzo.example", role: "Finance" },
  { id: "m4", name: "Bupe Sakala", email: "bupe@tuzo.example", role: "Door team" },
];

export const sampleLog: LogEntry[] = [
  { at: ago(150), by: "Njeri Mathenge", text: "Sent “Three days of voting left” to all nominees" },
  { at: ago(410), by: "Kelvin Oduya", text: "Created promo code TEAM10" },
  { at: ago(1500), by: "Njeri Mathenge", text: "Approved the nomination of Lerato Nkosi" },
  { at: ago(1710), by: "Demo Admin", text: "Gave Bupe Sakala the Door team role" },
];

/* Sponsors. Packages and prices are sample figures. */

export const packages: Record<string, { value: number; benefits: string[] }> = {
  Platinum: {
    value: 1_500_000,
    benefits: [
      "Name one award category",
      "Keynote slot",
      "Logo on stage and all posters",
      "Two VVIP tables",
      "Post-event report",
    ],
  },
  Gold: {
    value: 750_000,
    benefits: ["Panel seat", "Logo on stage", "One VIP table", "Post-event report"],
  },
  Silver: { value: 350_000, benefits: ["Logo on website", "Exhibition stand", "Six VIP tickets"] },
};
const sponsor = (
  id: string,
  name: string,
  tier: string,
  contact: string,
  paid: number,
  delivered: number,
): Sponsor => ({
  id,
  name,
  tier,
  contact,
  value: packages[tier]!.value,
  paid,
  logo: "",
  benefits: packages[tier]!.benefits.map((label, index) => ({ label, done: index < delivered })),
});
export const sampleSponsors: Sponsor[] = [
  sponsor("s1", "Baobab Bank", "Platinum", "partners@baobab.example", 1_500_000, 2),
  sponsor("s2", "Savanna Telecom", "Gold", "brand@savanna.example", 375_000, 1),
  sponsor("s3", "Zuri Logistics", "Silver", "hello@zuri.example", 0, 1),
];

/* Seating */

export const NOMINEE_PASS = "Nominee";
export type SeatTable = { id: number; seats: number; area: "Front" | "VIP" | "Main" };
export const seatTables: SeatTable[] = Array.from({ length: 16 }, (_, index) => ({
  id: index + 1,
  seats: 8,
  area: index < 3 ? "Front" : index < 8 ? "VIP" : "Main",
}));
const areasFor = (ticket: string): SeatTable["area"][] =>
  ticket === "VVIP" || ticket === NOMINEE_PASS
    ? ["Front", "VIP", "Main"]
    : ticket === "VIP"
      ? ["VIP", "Main"]
      : ["Main", "VIP"];

export const seatsTaken = (orders: Order[], seating: Record<string, number>, table: number) =>
  orders.filter((order) => seating[order.ref] === table).reduce((sum, order) => sum + order.qty, 0);

/** Seats everyone still waiting, best tickets first, keeping each booking together. */
export function autoSeat(orders: Order[], seating: Record<string, number>) {
  const next = { ...seating };
  const rank = (order: Order) =>
    ["Main", "VIP", "Front"].indexOf(areasFor(order.ticket)[0] ?? "Main");
  const waiting = orders
    .filter((order) => !next[order.ref])
    .sort((a, b) => rank(b) - rank(a) || b.qty - a.qty);
  for (const order of waiting) {
    const table = areasFor(order.ticket)
      .flatMap((area) => seatTables.filter((item) => item.area === area))
      .find((item) => seatsTaken(orders, next, item.id) + order.qty <= item.seats);
    if (table) next[order.ref] = table.id;
  }
  return next;
}

/* Promo codes */

export const samplePromos: Promo[] = [
  { code: "TEAM10", percent: 10, minQty: 5, limit: 40, active: true },
  { code: "EARLY20", percent: 20, minQty: 1, limit: 50, active: true },
  { code: "PARTNER50", percent: 50, minQty: 1, limit: 10, active: false },
];

/** Works out whether a code can be used on an order right now. */
export function checkPromo(
  promos: Promo[],
  orders: Order[],
  code: string,
  qty: number,
): { promo?: Promo; error?: string } {
  const promo = promos.find((item) => item.code === code.trim().toUpperCase());
  if (!promo || !promo.active) return { error: "That code isn't active." };
  const used = orders.filter((order) => order.promo === promo.code && !order.refunded).length;
  if (used >= promo.limit) return { error: "That code has been used up." };
  if (qty < promo.minQty) return { error: `That code needs ${promo.minQty} or more tickets.` };
  return { promo };
}

/* Judging documents */

export const documentKinds = [
  {
    id: "deck",
    name: "Pitch deck",
    hint: "PDF or PowerPoint",
    accept: ".pdf,.ppt,.pptx",
    required: true,
  },
  {
    id: "financials",
    name: "Financials",
    hint: "PDF or Excel, for the last 12 months",
    accept: ".pdf,.xls,.xlsx,.csv",
    required: true,
  },
  {
    id: "impact",
    name: "Proof of impact",
    hint: "PDF, Word or photo: customer numbers, press or letters",
    accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png",
    required: true,
  },
  {
    id: "registration",
    name: "Company registration",
    hint: "PDF or photo",
    accept: ".pdf,.jpg,.jpeg,.png",
    required: false,
  },
];
