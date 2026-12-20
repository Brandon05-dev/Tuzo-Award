import { useEffect, useRef, useState } from "react";
import { Download, FileText, ImagePlus, Share2 } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { PageHero, Section } from "../components";
import { a3Pdf, loadImage, saveFile } from "../canvas";
import {
  defaultFraming,
  drawPoster,
  firstName,
  posterDesigns,
  posterKinds,
  posterSizes,
  sizeNames,
  voteLink,
  type Framing,
  type PosterDesign,
  type PosterKind,
  type PosterSize,
  type PosterSpec,
} from "../posters";
import type { Nominee } from "../site";
import { Field, Filters, inputClass, Panel } from "../ui";

function Poster({
  spec,
  width,
  className,
}: {
  spec: PosterSpec;
  width: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // Redraw only when something on the poster changes.
  const key = JSON.stringify(spec);
  useEffect(() => {
    let stale = false;
    const target = canvas.current;
    if (target)
      void drawPoster(target, JSON.parse(key) as PosterSpec, width)
        .then((show) => {
          if (!stale) show();
        })
        .catch(() => undefined);
    return () => {
      stale = true;
    };
  }, [key, width]);
  return (
    <canvas
      ref={canvas}
      width={width}
      height={Math.round((posterSizes[spec.size].height / 1080) * width)}
      role="img"
      aria-label={`${spec.design} poster for ${spec.nominee.name}: ${spec.kind}, ${spec.size}`}
      className={className}
    />
  );
}

/** Shrinks a chosen picture so it can be kept in the browser. */
async function readPhoto(file: File) {
  const image = await loadImage(URL.createObjectURL(file));
  const scale = Math.min(1, 1100 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function PosterStudio({
  nominee,
  photo,
  onPhoto,
  onDownload,
}: {
  nominee: PosterSpec["nominee"];
  photo: string | null;
  /** Given in the portal, where nominees can put up their own picture. */
  onPhoto?: (photo: string) => void;
  onDownload?: () => void;
}) {
  const [kind, setKind] = useState<PosterKind>("Nominated");
  const [design, setDesign] = useState<PosterDesign>("Signature");
  const [size, setSize] = useState<PosterSize>("Social post");
  const [framing, setFraming] = useState<Framing>(defaultFraming);
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState("");
  const spec: PosterSpec = { nominee, photo, kind, design, size, framing };
  const base = `tuzo-2026-${nominee.name}-${kind}-${design}-${size}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  const render = async (type: "image/png" | "image/jpeg") => {
    const canvas = document.createElement("canvas");
    (await drawPoster(canvas, spec, posterSizes[size].pixels))();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.93));
    if (!blob) throw new Error("No picture");
    return { blob, width: canvas.width, height: canvas.height };
  };
  const run = (work: () => Promise<string>) => {
    setStatus("Preparing your poster…");
    work()
      .then((done) => {
        setStatus(done);
        onDownload?.();
      })
      .catch((error: unknown) =>
        setStatus(
          error instanceof DOMException && error.name === "AbortError"
            ? ""
            : "That didn't work. Please try again.",
        ),
      );
  };
  const savePng = () =>
    run(async () => {
      saveFile(`${base}.png`, (await render("image/png")).blob);
      return "Poster downloaded.";
    });
  const savePdf = () =>
    run(async () => {
      const { blob, width, height } = await render("image/jpeg");
      saveFile(`${base}.pdf`, await a3Pdf(blob, width, height));
      return "Print PDF downloaded.";
    });
  const share = () =>
    run(async () => {
      const file = new File([(await render("image/png")).blob], `${base}.png`, {
        type: "image/png",
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: `${nominee.name} is a Tuzo Awards 2026 nominee. Vote: ${voteLink(nominee)}`,
        });
        return "Poster shared.";
      }
      saveFile(file.name, file);
      return "Your browser can't share pictures, so the poster was downloaded instead.";
    });

  const sliders: { key: keyof Framing; label: string; min: number; max: number }[] = [
    { key: "zoom", label: "Zoom", min: 1, max: 2 },
    { key: "x", label: "Left and right", min: 0, max: 1 },
    { key: "y", label: "Up and down", min: 0, max: 1 },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
      <div className="space-y-6">
        <Panel title="Choose your poster">
          <div className="space-y-6">
            <div>
              <p className="mb-2 font-semibold">Message</p>
              <Filters label="Message" options={posterKinds} value={kind} onChange={setKind} />
            </div>
            <div>
              <p className="mb-2 font-semibold">Template</p>
              <div role="group" aria-label="Template" className="grid grid-cols-3 gap-3 sm:gap-4">
                {posterDesigns.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={design === option}
                    onClick={() => setDesign(option)}
                    className={`cursor-pointer rounded-lg border-2 p-1.5 text-left transition-colors sm:p-2.5 ${design === option ? "border-ink bg-cream" : "border-border bg-white hover:border-ink"}`}
                  >
                    <Poster
                      spec={{ ...spec, design: option, size: "Social post" }}
                      width={360}
                      className="w-full"
                    />
                    <span className="mt-2 block truncate text-sm font-semibold">{option}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-semibold">Size</p>
              <Filters label="Size" options={sizeNames} value={size} onChange={setSize} />
              <p className="mt-2 text-sm text-muted-foreground">{posterSizes[size].note}.</p>
            </div>
          </div>
        </Panel>
        {onPhoto || photo ? (
          <Panel
            title={onPhoto ? "Your photo" : "Adjust the photo"}
            {...(onPhoto
              ? { note: "Head and shoulders, at least 1,000 pixels wide. It stays on this device." }
              : {})}
          >
            <div className="space-y-5">
              {onPhoto ? (
                <Field
                  label={photo ? "Replace photo" : "Add your photo"}
                  error={problem || undefined}
                >
                  {(props) => (
                    <input
                      {...props}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className={`${inputClass} py-2.5`}
                      onChange={(change) => {
                        const file = change.target.files?.[0];
                        if (!file) return;
                        readPhoto(file)
                          .then((data) => {
                            setProblem("");
                            setFraming(defaultFraming);
                            onPhoto(data);
                          })
                          .catch(() =>
                            setProblem(
                              "That file can't be opened. Choose a JPG, PNG or WebP photo.",
                            ),
                          );
                      }}
                    />
                  )}
                </Field>
              ) : null}
              {photo ? (
                <div className="grid gap-5 sm:grid-cols-3">
                  {sliders.map(({ key, label, min, max }) => (
                    <label key={key} className="block">
                      <span className="mb-1 block font-semibold">{label}</span>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        step={0.01}
                        value={framing[key]}
                        onChange={(change) =>
                          setFraming({ ...framing, [key]: Number(change.target.value) })
                        }
                        className="h-11 w-full cursor-pointer accent-ink"
                      />
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
          </Panel>
        ) : null}
      </div>
      <div className="dash-card p-4 sm:p-5 lg:sticky lg:top-24">
        {photo || !onPhoto ? null : (
          <p className="mb-4 flex items-start gap-3 rounded-lg bg-gold p-3.5 font-medium">
            <ImagePlus aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            Add your photo to replace your initials.
          </p>
        )}
        <Poster
          spec={spec}
          width={1080}
          className="mx-auto block max-h-[70svh] w-auto max-w-full shadow-lg"
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {size === "A3 print" ? (
            <button type="button" onClick={savePdf} className="btn btn-gold cursor-pointer">
              <FileText aria-hidden="true" className="size-4" /> Download PDF
            </button>
          ) : (
            <button type="button" onClick={savePng} className="btn btn-gold cursor-pointer">
              <Download aria-hidden="true" className="size-4" /> Download PNG
            </button>
          )}
          {size === "A3 print" ? (
            <button type="button" onClick={savePng} className="btn btn-line cursor-pointer">
              <Download aria-hidden="true" className="size-4" /> Download PNG
            </button>
          ) : (
            <button type="button" onClick={share} className="btn btn-line cursor-pointer">
              <Share2 aria-hidden="true" className="size-4" /> Share
            </button>
          )}
        </div>
        <p role="status" className="mt-3 min-h-5 text-center text-sm font-medium">
          {status}
        </p>
      </div>
    </div>
  );
}

export function PostersPage({ nominee }: { nominee: Nominee }) {
  return (
    <>
      <PageHero
        title={`Posters for ${nominee.name}`}
        aside={
          <Link to="/nominees/$id" params={{ id: nominee.id }} className="btn btn-line-light">
            Back to {firstName(nominee.name)}'s profile
          </Link>
        }
      >
        Celebrate the nomination or ask people to vote. Every voting poster carries a QR code that
        opens {firstName(nominee.name)}'s ballot.
      </PageHero>
      <Section tone="cream">
        <PosterStudio
          nominee={nominee}
          photo={nominee.photo ? `/nominees/large/${nominee.photo}.webp` : null}
        />
      </Section>
    </>
  );
}
