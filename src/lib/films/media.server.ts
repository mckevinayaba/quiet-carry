import { publicClient } from "./public.server";
const notFound = () => new Response("Not found", { status: 404 });
const EDITION = /^edition-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
/**
 * Streams media for publicly readable letters only. The public client applies the
 * published-and-due rule, so drafts and scheduled letters never resolve here.
 * "download", "cover" and "edition-<id>" are attachments and need downloads enabled.
 */
export async function serveFilmMedia(request: Request, slug: string, kind: string) {
  const edition = EDITION.exec(kind)?.[1];
  if (!["video", "poster", "download", "cover"].includes(kind) && !edition) return notFound();
  const { data: film, error } = await publicClient()
    .from("films")
    .select("id,video_id,poster_id,downloads_enabled")
    .eq("slug", slug)
    .maybeSingle();
  if (error) return new Response("Temporarily unavailable", { status: 503 });
  const attachment = kind !== "video" && kind !== "poster";
  if (!film || (attachment && !film.downloads_enabled)) return notFound();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let mediaId = kind === "poster" || kind === "cover" ? film.poster_id : film.video_id;
  let suffix = kind === "cover" ? "-cover" : "";
  if (edition) {
    const { data: row } = await supabaseAdmin
      .from("film_editions")
      .select("media_id,kind,position")
      .eq("id", edition)
      .eq("film_id", film.id)
      .maybeSingle();
    if (!row) return notFound();
    mediaId = row.media_id;
    suffix = row.kind === "chapter" ? `-chapter-${row.position}` : `-${row.kind}`;
  }
  if (!mediaId) return notFound();
  const { data: media } = await supabaseAdmin
    .from("film_media")
    .select("path,verified")
    .eq("id", mediaId)
    .maybeSingle();
  if (!media?.verified) return notFound();
  const { data: url, error: e } = await supabaseAdmin.storage
    .from("film-media")
    .createSignedUrl(media.path, 120);
  if (e) return new Response("Temporarily unavailable", { status: 503 });
  const headers = new Headers();
  const range = request.headers.get("range");
  if (range) headers.set("range", range);
  const response = await fetch(url.signedUrl, { method: request.method, headers });
  const out = new Headers();
  for (const key of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
    "etag",
    "last-modified",
  ]) {
    const value = response.headers.get(key);
    if (value) out.set(key, value);
  }
  out.set("Cache-Control", kind === "poster" ? "public, max-age=60" : "no-store");
  out.set("X-Content-Type-Options", "nosniff");
  if (attachment) {
    const ext = media.path.split(".").pop() ?? "mp4";
    out.set("Content-Disposition", `attachment; filename="${slug}${suffix}.${ext}"`);
  }
  return new Response(response.body, { status: response.status, headers: out });
}
