import { displayFont, loadImage, qrSquares } from "./canvas";
import { categoryTitle, countryNames, type Nominee } from "./site";

export const posterKinds = ["Nominated", "Vote for me"] as const;
export type PosterKind = (typeof posterKinds)[number];
export const posterDesigns = ["Signature", "Gala", "Spotlight"] as const;
export type PosterDesign = (typeof posterDesigns)[number];

/** Every poster is laid out 1080 units wide, then drawn at whatever size is needed. */
const WIDTH = 1080;
export const posterSizes = {
  "Social post": { height: 1350, pixels: 1080, note: "For Instagram, LinkedIn and Facebook" },
  Story: { height: 1920, pixels: 1080, note: "For WhatsApp status and Instagram stories" },
  "A3 print": { height: 1527.6, pixels: 2480, note: "For print shops, offices and events" },
} as const;
export type PosterSize = keyof typeof posterSizes;
export const sizeNames = Object.keys(posterSizes) as PosterSize[];

/** Where the photo sits in its frame. `x` and `y` run from 0 to 1, `zoom` from 1. */
export type Framing = { x: number; y: number; zoom: number };
export const defaultFraming: Framing = { x: 0.5, y: 0.1, zoom: 1 };

export type PosterSpec = {
  nominee: Pick<Nominee, "id" | "name" | "company" | "category" | "stage" | "country">;
  /** Address or data URL of the portrait. Initials are drawn when there is none. */
  photo: string | null;
  kind: PosterKind;
  design: PosterDesign;
  size: PosterSize;
  framing: Framing;
};

export const voteLink = (nominee: Pick<Nominee, "id" | "category">) =>
  `${window.location.origin}/vote?category=${nominee.category}&nominee=${nominee.id}`;

const titles = /^(dr|prof|hrm|oba|eng|mr|mrs|ms|rev|pastor|hon|sir)\.?$/i;
export const firstName = (name: string) => {
  const words = name.trim().split(/\s+/);
  return words.find((word) => word.length > 1 && !titles.test(word)) ?? words[0] ?? "";
};
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

type Art = {
  context: CanvasRenderingContext2D;
  H: number;
  spec: PosterSpec;
  photo: HTMLImageElement | null;
  light: HTMLImageElement;
  dark: HTMLImageElement;
  ink: string;
  gold: string;
  cream: string;
};
type Points = [number, number][];
type TextStyle = {
  x: number;
  width: number;
  size: number;
  weight: number;
  colour: string;
  lines?: number;
  align?: CanvasTextAlign;
};

/** Splits text over as few lines as it needs, at the largest size that fits. */
function layout(context: CanvasRenderingContext2D, text: string, style: TextStyle) {
  const words = text.trim().split(/\s+/);
  for (let size = style.size; ; size -= 2) {
    context.font = `${style.weight} ${size}px ${displayFont}`;
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && context.measureText(next).width > style.width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
    const fits =
      lines.length <= (style.lines ?? 1) &&
      lines.every((item) => context.measureText(item).width <= style.width);
    if (fits || size <= 20) {
      const leading = size * 1.1;
      return {
        lines: lines.slice(0, style.lines ?? 1),
        size,
        leading,
        height: lines.length * leading,
      };
    }
  }
}

/** Writes text with its top edge at `y`, and returns where the next line can start. */
function write(art: Art, text: string, y: number, style: TextStyle) {
  const { context } = art;
  const { lines, size, leading } = layout(context, text, style);
  context.font = `${style.weight} ${size}px ${displayFont}`;
  context.fillStyle = style.colour;
  context.textAlign = style.align ?? "left";
  context.textBaseline = "alphabetic";
  lines.forEach((line, index) =>
    context.fillText(line, style.x, y + size * 0.82 + index * leading),
  );
  return y + lines.length * leading;
}

/** Writes a stack of lines that ends at `bottom`, and returns where it starts. */
function stack(art: Art, bottom: number, rows: { text: string; gap?: number; style: TextStyle }[]) {
  const total = rows.reduce(
    (sum, row) => sum + layout(art.context, row.text, row.style).height + (row.gap ?? 0),
    0,
  );
  let y = bottom - total;
  for (const row of rows) y = write(art, row.text, y, row.style) + (row.gap ?? 0);
  return bottom - total;
}

function shape(context: CanvasRenderingContext2D, points: Points) {
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.closePath();
}
function fill(art: Art, points: Points, colour: string) {
  shape(art.context, points);
  art.context.fillStyle = colour;
  art.context.fill();
}
const box = (x: number, y: number, w: number, h: number): Points => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
/** A box with two opposite corners cut off, as used across the site. */
const cutBox = (x: number, y: number, w: number, h: number, cut: number): Points => [
  [x + cut, y],
  [x + w, y],
  [x + w, y + h - cut],
  [x + w - cut, y + h],
  [x, y + h],
  [x, y + cut],
];

/** Fills the current path with the portrait, or with the nominee's initials. */
function portrait(
  art: Art,
  x: number,
  y: number,
  w: number,
  h: number,
  back: string,
  front: string,
) {
  const { context, photo, spec } = art;
  const { framing } = spec;
  context.save();
  context.clip();
  context.fillStyle = back;
  context.fillRect(x, y, w, h);
  if (photo) {
    const scale = Math.max(w / photo.width, h / photo.height) * framing.zoom;
    const wide = photo.width * scale;
    const tall = photo.height * scale;
    context.imageSmoothingQuality = "high";
    context.drawImage(photo, x - (wide - w) * framing.x, y - (tall - h) * framing.y, wide, tall);
  } else {
    const size = Math.min(w, h) * 0.46;
    context.font = `800 ${size}px ${displayFont}`;
    context.fillStyle = front;
    context.textAlign = "center";
    context.textBaseline = "alphabetic";
    context.fillText(initials(spec.nominee.name), x + w / 2, y + h / 2 + size * 0.35);
  }
  context.restore();
}

function qr(art: Art, x: number, y: number, side: number) {
  const { context } = art;
  const { size, path } = qrSquares(voteLink(art.spec.nominee));
  fill(art, box(x, y, side, side), "#fff");
  const unit = side / (size + 6);
  context.save();
  context.translate(x + unit * 3, y + unit * 3);
  context.scale(unit, unit);
  context.fillStyle = "#000";
  context.fill(new Path2D(path));
  context.restore();
}

function logo(art: Art, image: HTMLImageElement, x: number, y: number, width: number) {
  art.context.drawImage(image, x, y, width, (image.height / image.width) * width);
}

const facts = ({ nominee }: PosterSpec) => ({
  category: `${categoryTitle(nominee.category)}, ${nominee.stage}`,
  origin: [nominee.company, countryNames[nominee.country]].filter(Boolean).join(", "),
});

/** Ink poster: the portrait fills a slanted plane beside a gold edge. */
function signature(art: Art) {
  const { context, H, spec, ink, gold, light } = art;
  const vote = spec.kind === "Vote for me";
  const { category, origin } = facts(spec);
  fill(art, box(0, 0, WIDTH, H), ink);
  const left = 64;
  const width = vote ? 620 : WIDTH - 128;
  const foot = H - 64;
  const side = 270;
  const rows: { text: string; gap?: number; style: TextStyle }[] = [
    {
      text: vote ? "Your vote counts. Vote for" : "Proud to be a Tuzo Awards nominee",
      gap: 12,
      style: { x: left, width, size: 38, weight: 700, colour: gold },
    },
    {
      text: spec.nominee.name,
      gap: 4,
      style: { x: left, width, size: vote ? 82 : 96, weight: 800, colour: "#fff", lines: 2 },
    },
    {
      text: origin,
      gap: 16,
      style: { x: left, width, size: 34, weight: 500, colour: "#fff", lines: 2 },
    },
    {
      text: category,
      style: { x: left, width, size: 36, weight: 700, colour: gold, lines: 2 },
    },
  ];
  // The words decide where the portrait ends, so a long name never meets the footer.
  const words = rows.reduce(
    (sum, row) => sum + layout(context, row.text, row.style).height + (row.gap ?? 0),
    0,
  );
  const block = Math.max(words, vote ? side + 100 : 0, H > 1700 ? 420 : 0);
  const edge = foot - 56 - 40 - block - 64;
  fill(
    art,
    [
      [372, 0],
      [WIDTH, 0],
      [WIDTH, edge + 14],
      [172, edge + 14],
    ],
    gold,
  );
  shape(context, [
    [424, 0],
    [WIDTH, 0],
    [WIDTH, edge],
    [226, edge],
  ]);
  portrait(art, 226, 0, WIDTH - 226, edge, "#fff", ink);
  logo(art, light, 64, 64, 220);
  context.save();
  context.translate(128, edge - 4);
  context.rotate(-Math.PI / 2);
  write(art, vote ? "Vote 2026" : "Nominee 2026", -62, {
    x: 0,
    width: edge - 260,
    size: 76,
    weight: 800,
    colour: gold,
  });
  context.restore();

  if (vote) {
    const x = WIDTH - 64 - side;
    const y = edge + 78;
    fill(art, cutBox(x - 14, y - 14, side + 28, side + 28, 28), gold);
    qr(art, x, y, side);
    write(art, "Scan to vote", y + side + 26, {
      x: x + side / 2,
      width: side + 28,
      size: 44,
      weight: 800,
      colour: gold,
      align: "center",
    });
  }
  stack(art, edge + 64 + words, rows);
  fill(art, box(left, foot - 56, WIDTH - 128, 3), gold);
  write(
    art,
    vote ? "Voting closes 6 December 2026" : "Awards night, Nairobi, 12 December 2026",
    foot - 32,
    {
      x: left,
      width: 600,
      size: 30,
      weight: 600,
      colour: "#fff",
    },
  );
  write(art, "Tuzo Awards 2026", foot - 32, {
    x: WIDTH - left,
    width: 340,
    size: 30,
    weight: 700,
    colour: gold,
    align: "right",
  });
}

/** Light, formal poster: a round portrait inside a fine double frame. */
function gala(art: Art) {
  const { context, H, spec, ink, gold, cream, dark } = art;
  const vote = spec.kind === "Vote for me";
  const { category, origin } = facts(spec);
  const middle = WIDTH / 2;
  const band = vote ? 300 : 150;
  fill(art, box(0, 0, WIDTH, H), cream);
  fill(art, box(0, H - band, WIDTH, band), ink);
  fill(art, box(0, H - band - 12, WIDTH, 12), gold);
  context.strokeStyle = gold;
  context.lineWidth = 5;
  context.strokeRect(36, 36, WIDTH - 72, H - band - 84);
  context.lineWidth = 1.5;
  context.strokeRect(50, 50, WIDTH - 100, H - band - 112);
  logo(art, dark, middle - 105, 84, 210);

  const centred = (size: number, weight: number, lines = 1): TextStyle => ({
    x: middle,
    width: WIDTH - 200,
    size,
    weight,
    colour: ink,
    lines,
    align: "center",
  });
  const rows = [
    {
      text: vote ? `Vote for ${firstName(spec.nominee.name)}` : "Official nominee",
      gap: 10,
      style: centred(92, 800),
    },
    { text: category, gap: 34, style: centred(34, 600, 2) },
    { text: spec.nominee.name, gap: 6, style: centred(58, 800, 2) },
    { text: origin, gap: 0, style: centred(32, 500, 2) },
  ];
  const bottom = H - band - 84;
  const textTop =
    bottom -
    rows.reduce((sum, row) => sum + layout(context, row.text, row.style).height + row.gap, 0);
  const top = 206;
  const room = textTop - 24 - top;
  const radius = Math.min(room / 2 - 16, 370);
  const spare = Math.max(0, room - radius * 2 - 32);
  const centre = top + 16 + radius + spare / 3;
  const disc = (size: number, colour: string) => {
    context.beginPath();
    context.arc(middle, centre, size, 0, Math.PI * 2);
    context.fillStyle = colour;
    context.fill();
  };
  const reach = Math.min(440, radius * 1.5);
  // Two gold wings behind the portrait.
  const wing = (side: number) =>
    fill(
      art,
      [
        [middle, centre - radius * 0.42],
        [middle + side * reach, centre - radius * 0.2],
        [middle + side * reach, centre + radius * 0.2],
        [middle, centre + radius * 0.42],
      ],
      gold,
    );
  wing(-1);
  wing(1);
  disc(radius + 16, gold);
  disc(radius + 7, "#fff");
  context.beginPath();
  context.arc(middle, centre, radius, 0, Math.PI * 2);
  portrait(art, middle - radius, centre - radius, radius * 2, radius * 2, ink, gold);
  const start = stack(art, bottom - spare / 4, rows);
  const rule =
    start +
    [0, 1].reduce(
      (sum, index) =>
        sum + layout(context, rows[index]!.text, rows[index]!.style).height + rows[index]!.gap,
      0,
    ) -
    20;
  fill(art, box(middle - 60, rule, 120, 5), gold);

  if (vote) {
    qr(art, 72, H - band + 40, 220);
    const style = (size: number, weight: number, colour: string): TextStyle => ({
      x: 336,
      width: WIDTH - 336 - 72,
      size,
      weight,
      colour,
    });
    let y = write(art, "Scan to vote", H - band + 52, style(68, 800, gold));
    y = write(art, "It takes a minute. No account needed.", y + 10, style(34, 500, "#fff"));
    write(art, "Voting closes 6 December 2026", y + 10, style(34, 700, "#fff"));
  } else {
    write(art, "Tuzo Awards 2026: Built Here", H - band + 36, {
      ...centred(34, 700),
      colour: gold,
    });
    write(art, "Kilele Hall, Nairobi, 12 December 2026", H - band + 84, {
      ...centred(28, 500),
      colour: "#fff",
    });
  }
}

/** Gold poster: oversized headline, framed portrait and an ink name plate. */
function spotlight(art: Art) {
  const { H, spec, ink, gold, light } = art;
  const vote = spec.kind === "Vote for me";
  const { category, origin } = facts(spec);
  fill(art, box(0, 0, WIDTH, H), gold);
  fill(
    art,
    [
      [640, 0],
      [WIDTH, 0],
      [WIDTH, H],
      [300, H],
    ],
    "#fff",
  );
  const left = 64;
  fill(art, box(0, 0, WIDTH, 148), ink);
  logo(art, light, left, 26, 200);
  write(art, "Tuzo Awards 2026", 56, {
    x: WIDTH - left,
    width: 560,
    size: 34,
    weight: 700,
    colour: "#fff",
    align: "right",
  });
  const headline = vote ? `Vote for ${firstName(spec.nominee.name)}` : "I'm nominated";
  let y = write(art, headline, 180, {
    x: left,
    width: WIDTH - 128,
    size: 170,
    weight: 800,
    colour: ink,
  });
  y = write(art, category, y + 2, {
    x: left,
    width: WIDTH - 128,
    size: 40,
    weight: 700,
    colour: ink,
    lines: 2,
  });

  const plate = vote ? 300 : 236;
  const plateTop = H - plate - 56;
  const top = y + 34;
  const tall = plateTop + 70 - top;
  const wide = Math.min(820, tall * 1.02);
  const x = (WIDTH - wide) / 2 + 24;
  fill(art, cutBox(x - 34, top + 34, wide, tall, 70), ink);
  shape(art.context, cutBox(x, top, wide, tall, 70));
  portrait(art, x, top, wide, tall, "#fff", ink);

  fill(art, cutBox(left, plateTop, WIDTH - 128, plate, 44), ink);
  fill(art, box(left, plateTop + plate - 10, WIDTH - 172, 10), gold);
  const side = plate - 72;
  const width = vote ? WIDTH - 128 - 96 - side - 40 : WIDTH - 128 - 96;
  const inner = left + 56;
  const rows: { text: string; gap?: number; style: TextStyle }[] = [
    {
      text: spec.nominee.name,
      gap: 4,
      style: { x: inner, width, size: 70, weight: 800, colour: "#fff", lines: 2 },
    },
    {
      text: origin,
      gap: 14,
      style: { x: inner, width, size: 30, weight: 500, colour: "#fff", lines: 2 },
    },
    {
      text: vote ? "Scan to vote by 6 December" : "Awards night, Nairobi, 12 December 2026",
      style: { x: inner, width, size: vote ? 36 : 30, weight: 700, colour: gold },
    },
  ];
  const height = rows.reduce(
    (sum, row) => sum + layout(art.context, row.text, row.style).height + (row.gap ?? 0),
    0,
  );
  stack(art, plateTop + (plate - 10 + height) / 2, rows);
  if (vote) qr(art, WIDTH - left - 36 - side, plateTop + 31, side);
}

const painters = { Signature: signature, Gala: gala, Spotlight: spotlight };

/** Draws a poster on a canvas `width` pixels wide. */
export async function drawPoster(canvas: HTMLCanvasElement, spec: PosterSpec, width: number) {
  const [photo, light, dark] = await Promise.all([
    spec.photo ? loadImage(spec.photo) : null,
    loadImage("/brand/logo-gold.png"),
    loadImage("/brand/logo-dark.png"),
    ...[500, 600, 700, 800].map((weight) =>
      document.fonts.load(`${weight} 40px "Red Hat Display Variable"`),
    ),
  ]);
  const css = getComputedStyle(document.documentElement);
  // Painted off screen first, so quick changes never show a half-drawn poster.
  const sheet = document.createElement("canvas");
  const { height } = posterSizes[spec.size];
  const scale = width / WIDTH;
  sheet.width = width;
  sheet.height = Math.round(height * scale);
  const context = sheet.getContext("2d");
  if (!context) return () => undefined;
  context.scale(scale, scale);
  painters[spec.design]({
    context,
    H: sheet.height / scale,
    spec,
    photo: photo as HTMLImageElement | null,
    light: light as HTMLImageElement,
    dark: dark as HTMLImageElement,
    ink: css.getPropertyValue("--ink"),
    gold: css.getPropertyValue("--gold"),
    cream: css.getPropertyValue("--cream"),
  });
  return () => {
    canvas.width = sheet.width;
    canvas.height = sheet.height;
    canvas.getContext("2d")?.drawImage(sheet, 0, 0);
  };
}
