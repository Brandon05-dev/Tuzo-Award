import qrcode from "qrcode-generator";

/** Loads a picture ready to draw on a canvas. */
export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export const displayFont = '"Red Hat Display Variable", system-ui, sans-serif';

/** The brand colours, read from the stylesheet so drawings always match the site. */
export function brandColours() {
  const css = getComputedStyle(document.documentElement);
  return { ink: css.getPropertyValue("--ink"), gold: css.getPropertyValue("--gold") };
}

/** Sets the largest size, up to `size`, at which the text fits the width. */
export function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  size: number,
  weight: number,
  width: number,
) {
  let current = size;
  do {
    context.font = `${weight} ${current}px ${displayFont}`;
    current -= 2;
  } while (current > 18 && context.measureText(text).width > width);
}

export function saveFile(name: string, blob: Blob) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = name;
  anchor.click();
}

/** The dark squares of a QR code as a path, one unit to a square. */
export function qrSquares(value: string) {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const size = code.getModuleCount();
  let path = "";
  for (let row = 0; row < size; row++)
    for (let column = 0; column < size; column++)
      if (code.isDark(row, column)) path += `M${column} ${row}h1v1h-1z`;
  return { size, path };
}

/** Wraps a JPEG in a one-page A3 PDF, ready for a print shop. */
export async function a3Pdf(jpeg: Blob, width: number, height: number) {
  const text = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (part: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof part === "string" ? text.encode(part) : part;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (body: string, stream?: Uint8Array<ArrayBuffer>) => {
    offsets.push(length);
    add(`${offsets.length} 0 obj\n${body}\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  };
  const picture = new Uint8Array(await jpeg.arrayBuffer());
  const page = text.encode("q 841.89 0 0 1190.55 0 0 cm /Poster Do Q");
  add("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 1190.55] /Resources << /XObject << /Poster 4 0 R >> >> /Contents 5 0 R >>",
  );
  object(
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.length} >>`,
    picture,
  );
  object(`<< /Length ${page.length} >>`, page);
  const start = length;
  add(
    `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}`,
  );
  add(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
