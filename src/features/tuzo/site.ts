/** Social accounts shown in the footer and on the contact page. Placeholders until Tuzo has its own. */
export const links = {
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
  twitter: "https://x.com/",
  youtube: "https://www.youtube.com/",
};

export type Stage = "Rising" | "Established";

export type Nominee = {
  id: string;
  name: string;
  company: string;
  country: string;
  category: string;
  stage: Stage;
  photo: string | null;
};

export const event = {
  name: "Tuzo Awards Night 2026",
  theme: "Built Here",
  date: "Saturday 12 December 2026",
  time: "5:00 PM – 11:00 PM (EAT)",
  venue: "Kilele Hall",
  address: "Waiyaki Way, Westlands, Nairobi, Kenya",
  start: Date.parse("2026-12-12T17:00:00+03:00"),
  end: Date.parse("2026-12-12T23:00:00+03:00"),
};

/** The next edition, which nominations are open for. */
export const nextEdition = "Tuzo Awards 2027 in Kigali";

export const stats = [
  { value: "3rd", label: "Edition" },
  { value: "8", label: "African countries" },
  { value: "12", label: "Award categories" },
  { value: "264", label: "Nominees" },
];

/** Price of one vote in each market. Signed-up voters also get one free vote a day. */
export const voteRates = [
  { label: "Kenya", flag: "ke", currency: "KES", price: 20 },
  { label: "Uganda", flag: "ug", currency: "UGX", price: 580 },
  { label: "Tanzania", flag: "tz", currency: "TZS", price: 400 },
  { label: "Rwanda", flag: "rw", currency: "RWF", price: 220 },
  { label: "Other markets (USD)", flag: "", currency: "USD", price: 0.15 },
  { label: "Other markets (EUR)", flag: "", currency: "EUR", price: 0.14 },
];

export const values = [
  [
    "Be seen",
    "A public page, posters and a voting link that put each nominee in front of new customers.",
  ],
  ["Meet people", "A room full of founders, buyers, judges and funders on Awards Night."],
  ["Keep growing", "A year of mentoring for every winner, from a past winner or a judge."],
  ["Belong", "A circle of Tuzo nominees and winners that carries on after the night."],
] satisfies [string, string][];

/** The five-step summary of the awards process. The full eight phases are in `processSteps`. */
export const processSummary = [
  [
    "Nominations",
    "Anyone can nominate a young entrepreneur or changemaker, including themselves, from 1 to 30 September.",
  ],
  [
    "Checks",
    "The Tuzo team checks that each business is real, active and entered in the right category.",
  ],
  [
    "Nominees announced",
    "The final list of nominees is published on 5 October, and each nominee gets a page and a portal.",
  ],
  [
    "Public voting",
    "Anyone can vote until 6 December. Votes count for 40% of the result and the judges for 60%.",
  ],
  ["Awards Night", "Winners are announced at Kilele Hall in Nairobi on Saturday 12 December 2026."],
] satisfies [string, string][];

/** The eight participating markets. */
export const countries = [
  { code: "ke", name: "Kenya" },
  { code: "ug", name: "Uganda" },
  { code: "tz", name: "Tanzania" },
  { code: "rw", name: "Rwanda" },
  { code: "et", name: "Ethiopia" },
  { code: "ng", name: "Nigeria" },
  { code: "gh", name: "Ghana" },
  { code: "za", name: "South Africa" },
];

/** Nominations can also come from countries outside the eight markets. */
export const countryNames: Record<string, string> = {
  ...Object.fromEntries(countries.map((country) => [country.code, country.name])),
  bw: "Botswana",
  zm: "Zambia",
  zw: "Zimbabwe",
  mw: "Malawi",
};

export const categories = [
  {
    slug: "young-entrepreneur",
    title: "Young Entrepreneur of the Year",
    description:
      "Tuzo's top award, for the founder whose business has grown the most and done the most good.",
  },
  {
    slug: "tech-innovation",
    title: "Tech & Innovation",
    description: "Software, devices and AI that solve everyday problems for people and businesses.",
  },
  {
    slug: "fintech",
    title: "Fintech & Payments",
    description: "Saving, lending, paying and insuring, made easier and fairer.",
  },
  {
    slug: "agriculture-food",
    title: "Agriculture & Food",
    description: "Farming, food processing and getting food from the farm to the table.",
  },
  {
    slug: "health-care",
    title: "Health & Care",
    description: "Clinics, medicines, care at home and mental health support.",
  },
  {
    slug: "learning-skills",
    title: "Learning & Skills",
    description: "Schools, training, apprenticeships and learning apps.",
  },
  {
    slug: "creative-media",
    title: "Creative Arts & Media",
    description: "Film, music, animation, publishing, games and photography.",
  },
  {
    slug: "fashion-beauty",
    title: "Fashion & Beauty",
    description: "Clothing, shoes, accessories, hair and skincare made on the continent.",
  },
  {
    slug: "climate-environment",
    title: "Climate & Environment",
    description: "Clean energy, recycling, clean cooking and green transport.",
  },
  {
    slug: "community-impact",
    title: "Community Impact",
    description: "Projects that make life measurably better for a community.",
  },
  {
    slug: "retail-commerce",
    title: "Retail & E-commerce",
    description: "Shops, online stores, marketplaces and delivery.",
  },
  {
    slug: "tourism-hospitality",
    title: "Tourism & Hospitality",
    description: "Places to stay, eat and visit, and the people who run them.",
  },
];

export const categoryTitle = (slug: string) =>
  categories.find((category) => category.slug === slug)?.title ?? slug;

export const stages: { name: Stage; description: string }[] = [
  {
    name: "Rising",
    description:
      "Businesses that are usually under three years old, judged on early traction, originality and promise.",
  },
  {
    name: "Established",
    description:
      "Businesses with a longer track record, judged on growth, how well they are run and the good they do.",
  },
];

export const pillars = [
  {
    title: "Be seen",
    summary: "A public page, posters and press for every nominee, in eight countries.",
    items: [
      ["A nominee page", "A page of your own, with your story and a voting link to share."],
      ["Posters and badges", "Ready-made posters, a certificate and a badge for your website."],
      [
        "The winners' film",
        "Every winner is featured in a short film shown on the night and online.",
      ],
      ["Press", "Winners are announced to newsrooms in all eight countries."],
    ],
  },
  {
    title: "Meet people",
    summary: "Founders, buyers, judges and funders in one room.",
    items: [
      ["Awards Night", "An evening in Nairobi with nominees, judges, sponsors and guests."],
      ["Buyer meetings", "Short, booked meetings with buyers from sponsor companies."],
      ["Funder hour", "An hour on the night set aside for founders and funders."],
      ["Partners", "Introductions to suppliers and partners in other countries."],
    ],
  },
  {
    title: "Keep growing",
    summary: "Help with the business after the night is over.",
    items: [
      ["Mentoring", "A year of monthly mentoring with a past winner or a judge."],
      ["Workshops", "Short online workshops on pricing, hiring and raising money."],
      ["Feedback", "Every nominee gets the judges' written notes."],
      ["Tools", "Free months of software from Tuzo's partners."],
    ],
  },
  {
    title: "Belong",
    summary: "A circle of nominees and winners that carries on after the awards.",
    items: [
      ["The Tuzo circle", "A private group for everyone who has been nominated."],
      ["Meet-ups", "Get-togethers in each country through the year."],
      ["Across borders", "Help finding partners when you expand to a new country."],
      ["Giving back", "Winners mentor the next year's nominees."],
    ],
  },
] satisfies { title: string; summary: string; items: [string, string][] }[];

export const platform = [
  ["A page of your own", "Every nominee gets a public page and a link to share for votes."],
  ["Posters", "Ready-made posters and badges in every size social media needs."],
  ["Mentoring", "A year of mentoring for winners, with a past winner or a judge."],
  ["Buyer meetings", "Booked meetings with buyers from sponsor companies."],
  ["Funder hour", "Time on the night set aside for founders and funders."],
  ["Workshops", "Short online sessions on pricing, hiring and raising money."],
  ["Judges' notes", "Written feedback from the judges for every nominee."],
  ["The Tuzo circle", "A group of nominees and winners that stays in touch."],
] satisfies [string, string][];

export const programme = [
  "Arrivals and welcome drinks",
  "Founder stories on stage",
  "Panel: building for home",
  "Funder hour",
  "Dinner",
  "Live music",
  "The winners' film",
  "The awards",
];

export const processSteps: { title: string; text: string; points?: string[]; note?: string }[] = [
  {
    title: "Nominations",
    text: "From 1 to 30 September, anyone can nominate a young entrepreneur or changemaker in the eight countries, including themselves.",
    points: ["Customers", "Staff", "Friends and family", "Mentors", "Founders themselves"],
  },
  {
    title: "Checks",
    text: "The Tuzo team checks every entry. Entries that can't be checked are left out.",
    points: [
      "The business is real",
      "It is still trading",
      "The right category",
      "The right stage",
    ],
  },
  {
    title: "Nominees announced",
    text: "The final list of nominees is published on 5 October. Every nominee gets:",
    points: ["A public page", "A nominee portal", "Posters and a badge", "A voting link"],
  },
  {
    title: "Public voting",
    text: "Anyone can vote, with no account needed. Each vote costs KES 20 or the same in another currency.",
    points: ["Voting: 5 October to 6 December 2026"],
    note: "Votes count for 40% of the result. The judges' scores count for the other 60%.",
  },
  {
    title: "Judging",
    text: "A panel of judges reads each nominee's documents and scores them on:",
    points: ["Impact", "Originality", "Growth", "Leadership", "Customers", "Staying power"],
    note: "Judging runs from 7 to 11 December 2026.",
  },
  {
    title: "Checking the results",
    text: "Votes that look automated are held back, and the judges' scores and the public vote are combined.",
  },
  {
    title: "Winners told",
    text: "Winners are told privately before the night so they can be there, but the results stay secret until the awards.",
  },
  {
    title: "Awards Night",
    text: "Nominees, judges, sponsors and guests meet at Kilele Hall in Nairobi on Saturday 12 December 2026, where the winners are announced.",
    points: ["Founder stories", "A panel", "Funder hour", "Dinner", "Live music", "The awards"],
  },
];

const evening =
  "Entry to Tuzo Awards Night at Kilele Hall, with the founder stories, panel and awards, and a welcome drink.";

export const tickets = [
  {
    name: "Regular",
    features: ["Founder stories, panel and awards", "Welcome drink", "Open seating"],
    price: "KES 2,500",
    open: true,
    text: `${evening} Seating is open.`,
  },
  {
    name: "VIP",
    features: [
      "Everything in Regular",
      "Three-course dinner",
      "Seat in the VIP section",
      "Funder hour",
    ],
    price: "KES 6,000",
    open: true,
    text: `${evening} Plus a three-course dinner, a seat in the VIP section and a place at the funder hour.`,
  },
  {
    name: "VVIP",
    features: [
      "Everything in VIP",
      "Front-row table",
      "Drinks all evening",
      "Fast-track entry",
      "Meet the judges",
    ],
    price: "KES 12,000",
    open: true,
    text: "Everything in VIP, plus a table at the front, drinks all evening, fast-track entry and time to meet the judges.",
  },
  {
    name: "Early Bird",
    features: ["Founder stories, panel and awards", "Welcome drink", "Open seating"],
    price: "KES 1,500",
    open: false,
    text: `Our lowest price, for the first 100 tickets. ${evening}`,
  },
  {
    name: "Student",
    features: ["Founder stories, panel and awards", "Student ID needed at the door"],
    price: "KES 1,000",
    open: false,
    text: `${evening} For full-time students, with ID shown at the door.`,
  },
];
