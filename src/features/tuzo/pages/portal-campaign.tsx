import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download, ExternalLink } from "lucide-react";

import { brandColours, displayFont, fitText, loadImage, saveFile } from "../canvas";
import { demoNominee } from "../nominees";
import { categoryTitle } from "../site";
import { useStore } from "../store";
import { Field, Filters, inputClass, Panel, Tag } from "../ui";

const category = categoryTitle(demoNominee.category);
const path = `/vote?category=${demoNominee.category}&nominee=${demoNominee.id}`;

type Network = "WhatsApp" | "LinkedIn" | "X" | "Instagram";
const networks: Record<
  Network,
  {
    limit: number;
    write: (company: string, link: string) => string;
    open?: (text: string, link: string) => string;
  }
> = {
  WhatsApp: {
    limit: 4000,
    write: (company, link) =>
      `Hello! 👋 ${company} is nominated for ${category} at the *Tuzo Awards 2026*.\n\nVoting closes on 6 December and takes a minute, with no account needed. Please vote and pass this on:\n\n${link}\n\nAsante sana! 🏆`,
    open: (text) => `https://wa.me/?text=${encodeURIComponent(text)}`,
  },
  LinkedIn: {
    limit: 3000,
    write: (company, link) =>
      `I'm proud to share that ${company} has been nominated for ${category} at the Tuzo Awards 2026.\n\nThe Tuzo Awards celebrate young entrepreneurs and changemakers in 8 African countries. This nomination belongs to our team, our customers and everyone who believed in us early.\n\nIf our work has mattered to you, I'd be grateful for your vote before 6 December:\n${link}\n\n#TuzoAwards #BuiltHere`,
    open: (_text, link) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
  },
  X: {
    limit: 280,
    write: (company, link) =>
      `${company} is up for ${category} at the Tuzo Awards 2026 🏆 Voting closes 6 December. Vote for us: ${link} #TuzoAwards`,
    open: (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`,
  },
  Instagram: {
    limit: 2200,
    write: (company) =>
      `We're nominated! 🏆\n\n${company} is up for ${category} at the Tuzo Awards 2026, and your vote can take us to the stage in Nairobi.\n\n👉 Tap the link in our bio to vote before 6 December.\n\n#TuzoAwards #Tuzo2026 #BuiltHere #YoungAfrica`,
  },
};
const names = Object.keys(networks) as Network[];

function Post({ network }: { network: Network }) {
  const { profile } = useStore();
  const [link] = useState(() => window.location.origin + path);
  const { limit, write, open } = networks[network];
  const [text, setText] = useState(() => write(profile.company, link));
  const [copied, setCopied] = useState("");
  const copy = (what: string, value: string) =>
    void navigator.clipboard.writeText(value).then(() => setCopied(what));
  // X counts any link as 23 characters.
  const length =
    network === "X" ? text.replaceAll(link, "x".repeat(23)).length : Array.from(text).length;
  return (
    <Panel
      title={`${network} post`}
      note="Edit it to sound like you, then copy or open the app."
      actions={
        <Tag tone={length > limit ? "red" : "plain"}>
          {length.toLocaleString("en")} of {limit.toLocaleString("en")}
        </Tag>
      }
      className="max-w-3xl"
    >
      <Field
        label="Caption"
        error={length > limit ? `Too long for ${network}. Shorten it before posting.` : undefined}
      >
        {(props) => (
          <textarea
            {...props}
            rows={10}
            value={text}
            onChange={(change) => {
              setText(change.target.value);
              setCopied("");
            }}
            className={`${inputClass} h-auto py-3 leading-relaxed`}
          />
        )}
      </Field>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => copy("caption", text)}
          className="btn btn-gold cursor-pointer"
        >
          {copied === "caption" ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
          {copied === "caption" ? "Copied" : "Copy caption"}
        </button>
        {open ? (
          <a
            href={open(text, link)}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              // LinkedIn takes only the link, so leave the caption ready to paste.
              if (network === "LinkedIn") copy("caption", text);
            }}
            className="btn btn-line"
          >
            <ExternalLink aria-hidden="true" className="size-4" /> Open {network}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => copy("link", link)}
            className="btn btn-line cursor-pointer"
          >
            <Copy aria-hidden="true" className="size-4" />
            {copied === "link" ? "Link copied" : "Copy link for bio"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setText(write(profile.company, link))}
          className="btn cursor-pointer underline underline-offset-4"
        >
          Start again
        </button>
      </div>
      {network === "LinkedIn" ? (
        <p className="mt-4 text-sm text-muted-foreground">
          LinkedIn opens with your link. Paste the caption, which is copied for you.
        </p>
      ) : null}
    </Panel>
  );
}

export function Posts() {
  const [network, setNetwork] = useState<Network>("WhatsApp");
  return (
    <div className="space-y-5">
      <Filters label="App" options={names} value={network} onChange={setNetwork} />
      <Post key={network} network={network} />
    </div>
  );
}

type Drawing = { name: string; width: number; height: number };
const certificate: Drawing = { name: "tuzo-nominee-certificate.png", width: 1600, height: 1131 };
const badge: Drawing = { name: "tuzo-nominee-badge.png", width: 600, height: 600 };

function drawCertificate(
  context: CanvasRenderingContext2D,
  logo: HTMLImageElement,
  trophy: HTMLImageElement,
  name: string,
  company: string,
) {
  const { ink, gold } = brandColours();
  const { width, height } = certificate;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  const plane = (from: number, colour: string) => {
    context.fillStyle = colour;
    context.beginPath();
    context.moveTo(from + 150, 0);
    context.lineTo(width, 0);
    context.lineTo(width, height);
    context.lineTo(from, height);
    context.closePath();
    context.fill();
  };
  plane(1080, gold);
  plane(1116, ink);
  const tall = 700;
  context.drawImage(
    trophy,
    1385 - (trophy.width / trophy.height) * tall * 0.5,
    (height - tall) / 2,
    (trophy.width / trophy.height) * tall,
    tall,
  );
  context.drawImage(logo, 90, 90, 251, 120);
  context.fillStyle = ink;
  context.font = `700 36px ${displayFont}`;
  context.fillText("Certificate of nomination", 90, 360);
  fitText(context, name, 104, 800, 920);
  context.fillText(name, 90, 490);
  fitText(context, company, 44, 600, 900);
  context.fillText(company, 90, 560);
  context.fillStyle = gold;
  context.fillRect(90, 610, 180, 8);
  context.fillStyle = ink;
  context.font = `500 32px ${displayFont}`;
  context.fillText("is an official nominee for", 90, 700);
  fitText(context, `${category}, ${demoNominee.stage}`, 42, 700, 880);
  context.fillText(`${category}, ${demoNominee.stage}`, 90, 760);
  context.font = `500 32px ${displayFont}`;
  context.fillText("Tuzo Awards 2026: Built Here", 90, 820);
  context.font = `500 26px ${displayFont}`;
  context.fillText("Nairobi, 12 December 2026", 90, 1000);
  context.fillText("Sample made for a demonstration", 90, 1042);
}

function drawBadge(context: CanvasRenderingContext2D, seal: HTMLImageElement) {
  const { ink, gold } = brandColours();
  context.clearRect(0, 0, 600, 600);
  context.drawImage(seal, 0, 0, 600, 600);
  context.textAlign = "center";
  context.fillStyle = gold;
  context.font = `800 24px ${displayFont}`;
  context.fillText("TUZO AWARDS", 300, 200);
  context.fillStyle = "#fff";
  context.font = `800 66px ${displayFont}`;
  context.fillText("Nominee", 300, 296);
  fitText(context, category, 30, 600, 300);
  context.fillText(category, 300, 350);
  context.fillStyle = ink;
  context.font = `800 34px ${displayFont}`;
  context.fillText("2026", 300, 436);
  context.textAlign = "start";
}

function Picture({
  drawing,
  label,
  draw,
  className,
}: {
  drawing: Drawing;
  label: string;
  draw: (context: CanvasRenderingContext2D) => Promise<void>;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (context) void draw(context).catch(() => undefined);
  }, [draw]);
  return (
    <>
      <canvas
        ref={canvas}
        width={drawing.width}
        height={drawing.height}
        role="img"
        aria-label={label}
        className={className}
      />
      <button
        type="button"
        onClick={() =>
          canvas.current?.toBlob((blob) => {
            if (blob) saveFile(drawing.name, blob);
          })
        }
        className="btn btn-gold mt-5 cursor-pointer"
      >
        <Download aria-hidden="true" className="size-4" /> Download PNG
      </button>
    </>
  );
}

const ready = () => document.fonts.load('800 80px "Red Hat Display Variable"');

function Signature() {
  const { profile } = useStore();
  const body = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [link] = useState(() => window.location.origin + path);
  return (
    <Panel title="Email signature" note="Copy it, then paste it into your email settings.">
      <div ref={body} className="overflow-hidden rounded-lg border border-border p-5">
        <p style={{ margin: 0, fontFamily: "Arial, sans-serif", fontSize: 16, lineHeight: 1.5 }}>
          <strong>{profile.name}</strong>
          <br />
          {profile.company}
        </p>
        <p
          style={{
            margin: "12px 0 0",
            paddingTop: 12,
            borderTop: "3px solid #dfaf50",
            fontFamily: "Arial, sans-serif",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        >
          <strong>Tuzo Awards 2026 nominee</strong>
          <br />
          {category}
          <br />
          <a href={link} style={{ color: "#8a5f18", fontWeight: 700 }}>
            Vote for us
          </a>
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          const element = body.current;
          if (!element) return;
          const copy =
            typeof ClipboardItem === "undefined"
              ? navigator.clipboard.writeText(element.innerText)
              : navigator.clipboard.write([
                  new ClipboardItem({
                    "text/html": new Blob([element.innerHTML], { type: "text/html" }),
                    "text/plain": new Blob([element.innerText], { type: "text/plain" }),
                  }),
                ]);
          void copy.then(() => setCopied(true));
        }}
        className="btn btn-gold mt-5 cursor-pointer"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
        {copied ? "Copied" : "Copy signature"}
      </button>
    </Panel>
  );
}

const paintBadge = async (context: CanvasRenderingContext2D) => {
  await ready();
  drawBadge(context, await loadImage("/images/badge.webp"));
};

export function Certificates() {
  const { profile } = useStore();
  const { name, company } = profile;
  const paintCertificate = useCallback(
    async (context: CanvasRenderingContext2D) => {
      await ready();
      const [logo, trophy] = await Promise.all([
        loadImage("/brand/logo-dark.png"),
        loadImage("/images/trophy.webp"),
      ]);
      drawCertificate(context, logo, trophy, name, company);
    },
    [name, company],
  );
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <Panel title="Nominee certificate" note="Uses the name and company on your profile.">
        <Picture
          drawing={certificate}
          label={`Certificate of nomination for ${name}`}
          draw={paintCertificate}
          className="w-full rounded-lg border border-border"
        />
      </Panel>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
        <Panel title="Website badge" note="For your website, deck or product packaging.">
          <Picture
            drawing={badge}
            label="Tuzo 2026 nominee badge"
            draw={paintBadge}
            className="mx-auto block w-48"
          />
        </Panel>
        <Signature />
      </div>
    </div>
  );
}
