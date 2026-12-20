/**
 * Sample data for the partnership demo. Every figure, guest, voter and nomination here is invented.
 * It is generated from fixed seeds, so the server and the browser always agree and every
 * presentation starts from the same numbers.
 */
import { demoNominee, nominees } from "./nominees";
import { tickets } from "./site";
import type { Ballot, Nomination, NominationStatus, Order } from "./store";

/** The demo always opens on this moment: voting and ticket sales are both running. */
export const DEMO_START = Date.parse("2026-12-02T10:24:00+03:00");
const loadedAt = Date.now();
export const demoNow = () => DEMO_START + (Date.now() - loadedAt);

export const VOTE_PRICE = 20;
export const VOTING_ENDS = Date.parse("2026-12-06T23:59:59+03:00");

function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
const pickFrom =
  (next: () => number) =>
  <T>(list: readonly T[]): T =>
    list[Math.floor(next() * list.length)] as T;

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const code = (next: () => number) =>
  Array.from({ length: 6 }, () => ALPHABET[Math.floor(next() * ALPHABET.length)]).join("");

const firstNames =
  "Achieng Baraka Chipo Dalitso Esther Faraji Grace Hassan Imani Joseph Kagiso Lindiwe Mwangi Naledi Ochieng Palesa Rehema Samuel Thandi Wambui Yusuf Zawadi Chanda Kofi Adaeze Mercy".split(
    " ",
  );
const lastNames =
  "Kariuki Moyo Banda Otieno Mutua Dlamini Phiri Adeyemi Njoroge Mensah Okafor Tembo Khumalo Wanjala Nyambura Mwale Kiptoo Sithole Achola Hassan Mulenga Boateng".split(
    " ",
  );
const before = (minutes: number) => new Date(DEMO_START - minutes * 60_000).toISOString();

/** Votes each nominee holds when the demo opens. */
const tallyRandom = random(2026);
export const baseVotes = new Map(
  nominees.map((nominee) => {
    const roll = tallyRandom();
    return [
      nominee.id,
      nominee === demoNominee ? 2846 : Math.round(64 + 3600 * roll ** 5 + 160 * roll),
    ];
  }),
);
export const baseVoteTotal = [...baseVotes.values()].reduce((sum, votes) => sum + votes, 0);

/** Splits a total over the last four weeks of voting, with weekend lifts and a late climb. */
function spread(total: number, seed: number) {
  const next = random(seed);
  const days = Array.from({ length: 26 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 10, 7 + index));
    const weekend = date.getUTCDay() % 6 === 0 ? 1.35 : 1;
    const last = index === 25 ? 0.45 : 1; // Today is only part-way through.
    return {
      label: date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
      weight: (0.55 + index * 0.035 + next() * 0.45) * weekend * last,
    };
  });
  const sum = days.reduce((all, day) => all + day.weight, 0);
  let used = 0;
  return days.map((day, index) => {
    const value = index === days.length - 1 ? total - used : Math.round((day.weight / sum) * total);
    used += value;
    return { label: day.label, value };
  });
}
export const dailyVotes = spread(baseVoteTotal, 7);
export const portalDaily = spread(2846, 11);

const voterMarkets = [
  ["Kenya", 0.41],
  ["Nigeria", 0.16],
  ["South Africa", 0.12],
  ["Uganda", 0.1],
  ["Tanzania", 0.08],
  ["Ghana", 0.06],
  ["Rwanda", 0.04],
  ["Rest of the world", 0.03],
] as const;
export const votesByMarket = (total: number) =>
  voterMarkets.map(([label, share]) => ({ label, value: Math.round(total * share) }));

export const capacity: Record<string, number> = {
  Regular: 120,
  VIP: 40,
  VVIP: 20,
  "Early Bird": 100,
  Student: 40,
};

const orderRandom = random(411);
const pickOrder = pickFrom(orderRandom);
export const sampleOrders: Order[] = Array.from({ length: 62 }, (_, index) => {
  const first = pickOrder(firstNames);
  const last = pickOrder(lastNames);
  const ticket = pickOrder([
    "Regular",
    "Regular",
    "Regular",
    "Regular",
    "VIP",
    "VIP",
    "VVIP",
    "Early Bird",
  ]);
  const price = Number(tickets.find((item) => item.name === ticket)?.price.replace(/\D/g, ""));
  const qty = pickOrder([1, 1, 1, 1, 2, 2, 3]);
  return {
    ref: `T26-${code(orderRandom)}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    phone: `+254 7•• ••• ${100 + Math.floor(orderRandom() * 899)}`,
    ticket,
    qty,
    total: price * qty,
    method: pickOrder(["M-Pesa", "M-Pesa", "M-Pesa", "Card", "Airtel Money"]),
    at: before(18 + index * 340 + Math.floor(orderRandom() * 180)),
    checkedIn: false,
  };
});

const ballotRandom = random(88);
const pickBallot = pickFrom(ballotRandom);
export const sampleBallots: Ballot[] = Array.from({ length: 72 }, (_, index) => {
  const votes = pickBallot([1, 5, 10, 10, 10, 20, 25, 50, 50, 100, 200]);
  return {
    ref: `V26-${code(ballotRandom)}`,
    nomineeId: (index % 9 === 4 ? demoNominee : pickBallot(nominees)).id,
    votes,
    amount: votes * VOTE_PRICE,
    total: "",
    voter: `+${pickBallot(["254 7", "254 1", "27 8", "234 8", "255 7"])}•• ••• ${100 + Math.floor(ballotRandom() * 899)}`,
    method: pickBallot(["M-Pesa", "M-Pesa", "M-Pesa", "Airtel Money", "Card"]),
    status: index % 17 === 6 ? "Failed" : index === 2 ? "Pending" : "Paid",
    at: before(3 + index * 11 + Math.floor(ballotRandom() * 9)),
    counted: true,
  };
});

const nominationRows: [string, string, string, string, NominationStatus, string][] = [
  [
    "Nyokabi Maina",
    "TukoLima",
    "ke",
    "agriculture-food",
    "New",
    "TukoLima gives smallholder potato farmers in Nyandarua a shared cold store and a guaranteed buyer. In three seasons, 640 farmers have cut post-harvest losses from a third of the crop to under a tenth.",
  ],
  [
    "Tendai Moyo",
    "Ruvimbo Health",
    "zw",
    "health-care",
    "New",
    "Ruvimbo runs mobile antenatal clinics from converted vans. Midwives reach mothers in eleven rural wards every fortnight, and every visit is recorded on a tablet that works without a signal.",
  ],
  [
    "Kwame Asante",
    "Sika Ledger",
    "gh",
    "fintech",
    "Needs info",
    "Sika Ledger turns a market trader's handwritten sales book into a credit history. 2,100 traders in Kumasi use it, and two savings groups now lend against its records.",
  ],
  [
    "Lerato Nkosi",
    "Thuto Studio",
    "za",
    "learning-skills",
    "Approved",
    "Thuto Studio teaches animation and game art after school in Soweto. Forty-two learners have graduated, and half of them now earn from freelance work.",
  ],
  [
    "Chisomo Phiri",
    "MadeLocal Furniture",
    "mw",
    "young-entrepreneur",
    "New",
    "MadeLocal builds school desks from sustainably grown blue gum. The workshop employs 26 carpenters and delivered 3,800 desks last year.",
  ],
  [
    "Adaobi Nwosu",
    "Kira Beauty",
    "ng",
    "fashion-beauty",
    "Approved",
    "Kira makes shea-based hair care for textured hair. It began at a kitchen table in Enugu and now sells in 70 salons and three supermarket chains.",
  ],
  [
    "Juma Mushi",
    "Twende Trails",
    "tz",
    "tourism-hospitality",
    "New",
    "Twende trains village guides and sells community-led treks around Kilimanjaro. Sixty per cent of every booking stays in the village.",
  ],
  [
    "Mutinta Zulu",
    "Chuma Solar",
    "zm",
    "climate-environment",
    "New",
    "Chuma leases solar dryers to women's groups drying mango and tomato. Nineteen groups now sell year-round instead of three months of the year.",
  ],
  [
    "Peter Okello",
    "Boda Parts Direct",
    "ug",
    "retail-commerce",
    "Needs info",
    "Boda Parts Direct delivers genuine motorcycle spares in Kampala within two hours, ordered over WhatsApp. It serves 900 riders a week.",
  ],
  [
    "Sarah Cherono",
    "Msingi Homes",
    "ke",
    "climate-environment",
    "New",
    "Msingi builds two-bedroom homes from compressed earth blocks in Eldoret, at about sixty per cent of the cost of stone.",
  ],
  [
    "Thabo Molefe",
    "Letsema AI",
    "bw",
    "tech-innovation",
    "New",
    "Letsema's phone app identifies cattle disease from a photo, in Setswana and English. It is being piloted with 300 farmers and two veterinary offices.",
  ],
  [
    "Zainab Bello",
    "Labari Media",
    "ng",
    "creative-media",
    "Declined",
    "Labari publishes Hausa-language documentaries for young people online and runs a small newsroom in Kano.",
  ],
  [
    "Eric Uwimana",
    "FlowDesk",
    "rw",
    "tech-innovation",
    "Approved",
    "FlowDesk gives clinics and schools one simple system for stock, payroll and invoices. Forty organisations in Kigali run on it.",
  ],
  [
    "Nomvula Cele",
    "Umlando Prints",
    "za",
    "fashion-beauty",
    "New",
    "Umlando turns archive photographs into modern textile prints, paying a royalty to the families pictured. Its fabrics have shown at two fashion weeks.",
  ],
];
const nominationRandom = random(27);
export const sampleNominations: Nomination[] = nominationRows.map(
  ([founder, company, country, category, status, story], index) => ({
    ref: index === 0 ? "N27-4K7Q2M" : `N27-${code(nominationRandom)}`,
    kind: index % 3 === 1 ? "other" : "self",
    founder,
    email: `${founder.split(" ")[0]}@${company.replace(/\W/g, "")}.example`.toLowerCase(),
    phone: "",
    company,
    website: `https://${company.replace(/\W/g, "").toLowerCase()}.example`,
    country,
    category,
    story,
    nominator:
      index % 3 === 1
        ? `${pickFrom(nominationRandom)(firstNames)} ${pickFrom(nominationRandom)(lastNames)}`
        : "",
    status,
    at: before(95 + index * 510),
  }),
);
