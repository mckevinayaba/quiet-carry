import type { Film } from "./types";
import { letterDate, longDate } from "./types";
import regularFont from "@/assets/CormorantGaramond_400Regular.asset.json";
import boldFont from "@/assets/CormorantGaramond_700Bold.asset.json";
import logo from "@/assets/brand-logo.asset.json";

const SITE = "www.thenoteyouneeded.today";
const BRAND = "The Note You Needed Today";
const HEART =
  "M12 21 C12 21 3 14.5 3 8.5 C3 5.4 5.4 3 8.5 3 C10.2 3 11.6 3.9 12 5 C12.4 3.9 13.8 3 15.5 3 C18.6 3 21 5.4 21 8.5 C21 14.5 12 21 12 21 Z";

/** The approved round logo, redrawn to PNG because PDFs cannot hold WebP. */
async function roundLogo() {
  const img = new Image();
  img.src = logo.url;
  await img.decode();
  const size = 480;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, 0, 0, size, size);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) throw new Error("Logo unavailable");
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Typesets the complete approved letter, line for line, as an A4 keepsake.
 * Runs in the browser only; nothing is shortened or reworded.
 */
export async function buildLetterPdf(film: Film) {
  const [{ PDFDocument, rgb }, { default: fontkit }, regularBytes, boldBytes, logoBytes] =
    await Promise.all([
      import("pdf-lib"),
      import("@pdf-lib/fontkit"),
      fetch(regularFont.url).then((r) => r.arrayBuffer()),
      fetch(boldFont.url).then((r) => r.arrayBuffer()),
      roundLogo(),
    ]);
  // Fonts are embedded whole: subsetting this typeface drops letters from the page.
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  // Joined letterforms (fi, qu) leave gaps when measured, so letters are set singly.
  const features = { liga: false, dlig: false, clig: false, calt: false, hlig: false };
  const regular = await doc.embedFont(regularBytes, { features });
  const bold = await doc.embedFont(boldBytes, { features });
  const logoImage = await doc.embedPng(logoBytes);
  const date = longDate(letterDate(film));
  doc.setTitle(film.title);
  doc.setAuthor(BRAND);
  doc.setSubject(`${film.written_on ? "Originally written on" : "Published on"} ${date}`);
  doc.setCreator(SITE);

  const W = 595.28,
    H = 841.89,
    MARGIN = 72,
    BOTTOM = 84,
    WIDTH = W - MARGIN * 2;
  const paper = rgb(0.973, 0.953, 0.91),
    ink = rgb(0.18, 0.16, 0.145),
    muted = rgb(0.42, 0.38, 0.34),
    burgundy = rgb(0.541, 0.224, 0.184),
    gold = rgb(0.722, 0.553, 0.373);
  const glyphs = new Set(regular.getCharacterSet());
  // Keeps every word; only symbols the typeface cannot draw are dropped.
  const clean = (text: string) =>
    [...text.replace(/\t/g, " ")].filter((c) => glyphs.has(c.codePointAt(0) ?? 0)).join("");

  let page = doc.addPage([W, H]);
  let y = H - MARGIN;
  const dress = () => {
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: paper });
    page.drawRectangle({
      x: 30,
      y: 30,
      width: W - 60,
      height: H - 60,
      borderColor: gold,
      borderWidth: 0.6,
    });
  };
  dress();
  const room = (needed: number) => {
    if (y - needed < BOTTOM) {
      page = doc.addPage([W, H]);
      dress();
      y = H - MARGIN;
    }
  };
  const wrap = (text: string, font: typeof regular, size: number, width = WIDTH) => {
    const lines: string[] = [];
    let line = "";
    for (const word of clean(text).split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const write = (
    text: string,
    options: {
      font?: typeof regular;
      size?: number;
      leading?: number;
      color?: typeof ink;
      center?: boolean;
      indent?: number;
      after?: number;
    } = {},
  ) => {
    const { font = regular, size = 13.5, color = ink, center = false, indent = 0 } = options;
    const leading = options.leading ?? size * 1.5;
    const after = options.after ?? 9;
    for (const line of wrap(text, font, size, WIDTH - indent)) {
      room(leading);
      y -= leading;
      const x = center ? (W - font.widthOfTextAtSize(line, size)) / 2 : MARGIN + indent;
      page.drawText(line, { x, y, size, font, color });
    }
    y -= after;
  };
  const rule = () => {
    room(16);
    y -= 8;
    page.drawLine({
      start: { x: MARGIN, y },
      end: { x: W - MARGIN, y },
      thickness: 0.6,
      color: gold,
      dashArray: [3, 3],
    });
    y -= 8;
  };
  const signature = (text: string) => {
    const name = clean(text.replace("♡", "")).trim();
    const size = 22;
    room(40);
    y -= 34;
    page.drawText(name, { x: MARGIN, y, size, font: bold, color: burgundy });
    if (text.includes("♡"))
      page.drawSvgPath(HEART, {
        x: MARGIN + bold.widthOfTextAtSize(name, size) + 6,
        y: y + 16,
        scale: 0.72,
        borderColor: burgundy,
        borderWidth: 1.7,
      });
    y -= 10;
  };
  const receipt = (label: string, value: string) => {
    const rows = wrap(value, regular, 12, WIDTH - 58);
    (rows.length ? rows : [""]).forEach((line, i) => {
      room(17);
      y -= 17;
      if (i === 0) page.drawText(label, { x: MARGIN, y, size: 9.5, font: bold, color: burgundy });
      page.drawText(line, { x: MARGIN + 58, y, size: 12, font: regular, color: ink });
    });
    y -= 5;
  };

  // Masthead
  const mark = 74;
  page.drawImage(logoImage, { x: (W - mark) / 2, y: y - mark, width: mark, height: mark });
  y -= mark + 12;
  if (film.category)
    write(film.category.toUpperCase(), {
      size: 9,
      color: burgundy,
      center: true,
      after: 2,
      font: bold,
    });
  write(`${film.written_on ? "Originally written on" : "Published on"} ${date}`, {
    size: 11,
    color: muted,
    center: true,
    after: 20,
  });

  const lines = film.letter.split("\n").map((l) => l.trim());
  const has = (text: string) => lines.includes(text.trim());
  if (!has(film.title)) {
    write(film.title, { font: bold, size: 27, leading: 31, center: true, after: 10 });
    if (film.dedication && !film.dedication.includes("\n"))
      write(film.dedication, { size: 14, color: muted, center: true, after: 22 });
  }
  let inReceipt = false;
  for (const line of lines) {
    const field = /^(FROM|TO|DATE|TOTAL):\s*(.*)$/.exec(line);
    if (field) {
      if (!inReceipt) rule();
      inReceipt = true;
      receipt(field[1] ?? "", field[2] ?? "");
      continue;
    }
    if (inReceipt && line) {
      rule();
      inReceipt = false;
    }
    if (!line) continue;
    if (line === film.title)
      write(line, { font: bold, size: 27, leading: 31, center: true, after: 22 });
    else if (line === BRAND)
      write(line.toUpperCase(), { font: bold, size: 9, color: burgundy, center: true, after: 2 });
    else if (line.startsWith("Public letter"))
      write(line, { size: 11, color: muted, center: true, after: 12 });
    else if (line === film.signature.trim()) signature(line);
    else if (line === SITE) write(line, { size: 11, color: muted, after: 4 });
    else if (line === film.signature_line.trim()) write(line, { font: bold, color: burgundy });
    else write(line);
  }
  if (inReceipt) rule();
  if (!lines.some((l) => l.startsWith("FROM:")) && film.receipt_from) {
    rule();
    receipt("FROM", film.receipt_from);
    receipt("TO", film.receipt_to);
    receipt("DATE", film.receipt_date);
    receipt("TOTAL", film.receipt_total);
    rule();
  }
  if (!has(film.signature)) signature(film.signature);
  if (!has(SITE)) write(SITE, { size: 11, color: muted, after: 4 });

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const footer = `${BRAND}  ·  ${SITE}  ·  ${i + 1} / ${pages.length}`;
    p.drawText(footer, {
      x: (W - regular.widthOfTextAtSize(footer, 8.5)) / 2,
      y: 44,
      size: 8.5,
      font: regular,
      color: muted,
    });
  });
  const bytes = await doc.save();
  return {
    blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
    pages: pages.length,
  };
}
