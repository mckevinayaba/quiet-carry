// Bounded ISO-BMFF reads; never download an entire movie into server memory.
import { validDuration, FOUNDER_FILM_SLUG, FOUNDER_FILM_MAX_SECONDS } from "./types";
interface Box {
  type: string;
  start: number;
  end: number;
  body: number;
}
function boxes(bytes: Uint8Array, start = 0, end = bytes.length): Box[] {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out: Box[] = [];
  for (let p = start; p < end; ) {
    if (p + 8 > end) throw new Error("Truncated MP4 metadata");
    let size = v.getUint32(p);
    let header = 8;
    if (size === 1) {
      if (p + 16 > end) throw new Error("Invalid MP4");
      size = Number(v.getBigUint64(p + 8));
      header = 16;
    }
    if (size === 0) size = end - p;
    if (size < header || p + size > end || !Number.isSafeInteger(size))
      throw new Error("Invalid MP4 box");
    out.push({
      type: String.fromCharCode(...bytes.slice(p + 4, p + 8)),
      start: p,
      end: p + size,
      body: p + header,
    });
    p += size;
    if (out.length > 10000) throw new Error("Excessive MP4 metadata");
  }
  return out;
}
export function parseMovie(bytes: Uint8Array) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const root = boxes(bytes);
  const moov = root.find((b) => b.type === "moov");
  if (!moov) throw new Error("Missing movie metadata");
  const children = boxes(bytes, moov.body, moov.end);
  if (children.some((b) => b.type === "mvex"))
    throw new Error("Fragmented MP4 is not supported; upload a standard MP4");
  let width = 0,
    height = 0,
    duration = 0,
    video = false;
  for (const track of children.filter((b) => b.type === "trak")) {
    const t = boxes(bytes, track.body, track.end);
    const tk = t.find((b) => b.type === "tkhd"),
      mdia = t.find((b) => b.type === "mdia");
    if (!tk || !mdia) throw new Error("Invalid media track");
    const m = boxes(bytes, mdia.body, mdia.end);
    const mdhd = m.find((b) => b.type === "mdhd"),
      hdlr = m.find((b) => b.type === "hdlr"),
      minf = m.find((b) => b.type === "minf");
    if (!mdhd || !hdlr || !minf) throw new Error("Invalid track metadata");
    const version = bytes[mdhd.body];
    if (version !== 0 && version !== 1) throw new Error("Unsupported track");
    const scale = v.getUint32(mdhd.body + (version === 1 ? 20 : 12));
    const declared =
      version === 1 ? Number(v.getBigUint64(mdhd.body + 24)) : v.getUint32(mdhd.body + 16);
    if (!scale) throw new Error("Invalid timescale");
    const stbl = boxes(bytes, minf.body, minf.end).find((b) => b.type === "stbl");
    if (!stbl) throw new Error("Missing sample table");
    const table = boxes(bytes, stbl.body, stbl.end);
    const stts = table.find((b) => b.type === "stts");
    if (!stts) throw new Error("Missing sample timing");
    const count = v.getUint32(stts.body + 4);
    if (count > 100000 || stts.body + 8 + count * 8 > stts.end)
      throw new Error("Invalid sample timing");
    let ticks = 0;
    for (let i = 0; i < count; i++)
      ticks += v.getUint32(stts.body + 8 + i * 8) * v.getUint32(stts.body + 12 + i * 8);
    const seconds = Math.max(declared, ticks) / scale;
    // Metadata verification is independent of publication. Only the named
    // founder release can publish above 90 seconds (enforced in the database).
    if (!validDuration(seconds, FOUNDER_FILM_SLUG))
      throw new Error(`Supported film metadata may not exceed ${FOUNDER_FILM_MAX_SECONDS} seconds`);
    duration = Math.max(duration, seconds);
    const kind = String.fromCharCode(...bytes.slice(hdlr.body + 8, hdlr.body + 12));
    if (kind === "vide") {
      const stsd = table.find((b) => b.type === "stsd");
      if (!stsd) throw new Error("Missing video codec");
      const codec = String.fromCharCode(...bytes.slice(stsd.body + 12, stsd.body + 16));
      if (codec !== "avc1" && codec !== "avc3")
        throw new Error("Please upload an H.264 MP4 for reliable mobile playback");
      width = v.getUint32(tk.end - 8) / 65536;
      height = v.getUint32(tk.end - 4) / 65536;
      video = true;
    }
  }
  if (!video || width <= 0 || height <= 0 || !validDuration(duration, FOUNDER_FILM_SLUG))
    throw new Error("Unverifiable video");
  return { duration, width, height };
}
export async function inspectStoredMp4(
  read: (start: number, end: number) => Promise<Uint8Array>,
  size: number,
) {
  if (size < 24 || size > 150 * 1024 * 1024) throw new Error("MP4 must be under 150 MB");
  let p = 0;
  for (let n = 0; n < 128 && p < size; n++) {
    const h = await read(p, Math.min(p + 15, size - 1));
    if (h.length < 8) throw new Error("Invalid MP4");
    const v = new DataView(h.buffer, h.byteOffset, h.byteLength);
    let len = v.getUint32(0);
    const type = String.fromCharCode(...h.slice(4, 8));
    if (len === 1) {
      if (h.length < 16) throw new Error("Invalid MP4");
      len = Number(v.getBigUint64(8));
    }
    if (len === 0) len = size - p;
    if (len < 8 || p + len > size || !Number.isSafeInteger(len)) throw new Error("Invalid MP4");
    if (n === 0 && type !== "ftyp") throw new Error("Not an MP4");
    if (type === "moov") {
      if (len > 8 * 1024 * 1024) throw new Error("Movie metadata is too large");
      return parseMovie(await read(p, p + len - 1));
    }
    p += len;
  }
  throw new Error("Missing or unsupported movie metadata");
}
