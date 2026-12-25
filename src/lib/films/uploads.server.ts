import { inspectStoredMp4 } from "./mp4";
export async function verifyVideo(id: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin
    .from("film_media")
    .select("*")
    .eq("id", id)
    .single();
  if (error || row.kind !== "video") throw new Error("Video not found");
  const { data: info, error: infoError } = await supabaseAdmin.storage
    .from("film-media")
    .info(row.path);
  if (infoError) throw new Error("Uploaded file not found");
  const size = Number(info.size);
  if (size !== Number(row.bytes)) throw new Error("Upload size does not match");
  const { data: url, error: e } = await supabaseAdmin.storage
    .from("film-media")
    .createSignedUrl(row.path, 120);
  if (e) throw new Error("Cannot verify media");
  const meta = await inspectStoredMp4(async (start, end) => {
    const r = await fetch(url.signedUrl, { headers: { Range: `bytes=${start}-${end}` } });
    if (r.status !== 206)
      throw new Error("Storage must support range requests for media verification");
    const length = Number(r.headers.get("content-length"));
    if (length > 8 * 1024 * 1024) throw new Error("Metadata read too large");
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length !== end - start + 1) throw new Error("Incomplete metadata");
    return bytes;
  }, size);
  const { error: update } = await supabaseAdmin
    .from("film_media")
    .update({ ...meta, verified: true })
    .eq("id", id);
  if (update) throw new Error("Unable to verify video");
  return { ...meta, id };
}
export async function finishUpload(id: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin
    .from("film_media")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw new Error("Upload not found");
  if (row.kind === "video") return verifyVideo(id);
  const { data: info, error: e } = await supabaseAdmin.storage.from("film-media").info(row.path);
  if (e || Number(info.size) !== Number(row.bytes) || Number(info.size) > 10 * 1024 * 1024)
    throw new Error("Invalid cover upload");
  const { data: blob, error: d } = await supabaseAdmin.storage
    .from("film-media")
    .download(row.path);
  if (d) throw new Error("Cover not found");
  const b = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
  const image =
    (b[0] === 255 && b[1] === 216 && b[2] === 255) ||
    (b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71) ||
    (String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...b.slice(8, 12)) === "WEBP");
  if (!image) throw new Error("Invalid image file");
  const { error: u } = await supabaseAdmin
    .from("film_media")
    .update({ verified: true })
    .eq("id", id);
  if (u) throw new Error("Unable to verify cover");
  return { id, duration: 0, width: 0, height: 0 };
}
