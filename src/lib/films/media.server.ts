import { publicClient } from "./public.server";
export async function serveFilmMedia(request: Request, slug: string, kind: string) {
  if (!["video", "poster", "download"].includes(kind))
    return new Response("Not found", { status: 404 });
  const { data: film, error } = await publicClient()
    .from("films")
    .select("video_id,poster_id,downloads_enabled")
    .eq("slug", slug)
    .maybeSingle();
  if (error) return new Response("Temporarily unavailable", { status: 503 });
  if (!film || (kind === "download" && !film.downloads_enabled))
    return new Response("Not found", { status: 404 });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: media } = await supabaseAdmin
    .from("film_media")
    .select("path,verified")
    .eq("id", (kind === "poster" ? film.poster_id : film.video_id) ?? "")
    .maybeSingle();
  if (!media?.verified) return new Response("Not found", { status: 404 });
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
  if (kind === "download") out.set("Content-Disposition", `attachment; filename="${slug}.mp4"`);
  return new Response(response.body, { status: response.status, headers: out });
}
