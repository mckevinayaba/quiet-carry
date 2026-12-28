import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mediaUrl, type Film, type FilmDownload } from "./types";
export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("authorization") === `Bearer ${key}`)
          h.delete("authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}
const FORMATS: Record<string, string> = {
  mp4: "MP4",
  jpg: "JPG",
  jpeg: "JPG",
  png: "PNG",
  webp: "WEBP",
};
const extension = (path: string) => path.split(".").pop()?.toLowerCase() ?? "";
export async function decorateFilms(
  rows: Database["public"]["Tables"]["films"]["Row"][],
): Promise<Film[]> {
  // Only media attached to already-authorised public/admin film rows is projected.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const downloadable = rows.filter((r) => r.downloads_enabled).map((r) => r.id);
  const { data: editions, error: editionError } = downloadable.length
    ? await supabaseAdmin
        .from("film_editions")
        .select("id,film_id,media_id,kind,label,position")
        .in("film_id", downloadable)
        .order("position")
        .order("created_at")
    : { data: [], error: null };
  if (editionError) throw new Error("Unable to load film metadata");
  const ids = [
    ...rows.flatMap((r) => [r.video_id, r.poster_id]),
    ...(editions ?? []).map((e) => e.media_id),
  ].filter((id): id is string => !!id);
  const { data, error } = ids.length
    ? await supabaseAdmin
        .from("film_media")
        .select("id,path,verified,duration,width,height,bytes")
        .in("id", ids)
    : { data: [], error: null };
  if (error) throw new Error("Unable to load film metadata");
  const media = (id: string | null) => data?.find((m) => m.id === id && m.verified);
  return rows.map((r) => {
    const video = media(r.video_id);
    const poster = media(r.poster_id);
    const downloads: FilmDownload[] = [];
    const add = (
      m: NonNullable<ReturnType<typeof media>>,
      kind: FilmDownload["kind"],
      key: string,
      label: string,
      suffix: string,
    ) =>
      downloads.push({
        key,
        kind,
        label,
        url: mediaUrl(r.slug, key),
        filename: `${r.slug}${suffix}.${extension(m.path)}`,
        format: FORMATS[extension(m.path)] ?? extension(m.path).toUpperCase(),
        width: m.width || null,
        height: m.height || null,
        duration: m.duration ? Number(m.duration) : null,
        bytes: m.bytes ? Number(m.bytes) : null,
      });
    if (r.downloads_enabled) {
      if (video) add(video, "film", "download", "", "");
      let chapter = 0;
      for (const e of (editions ?? []).filter((e) => e.film_id === r.id)) {
        const m = media(e.media_id);
        if (!m) continue;
        if (e.kind === "chapter") chapter += 1;
        add(
          m,
          e.kind as FilmDownload["kind"],
          `edition-${e.id}`,
          e.label || (e.kind === "chapter" ? `Chapter ${chapter}` : ""),
          e.kind === "chapter" ? `-chapter-${e.position}` : `-${e.kind}`,
        );
      }
      if (poster) add(poster, "cover", "cover", "", "-cover");
    }
    return {
      ...r,
      duration: Number(video?.duration ?? 0),
      width: video?.width ?? 1080,
      height: video?.height ?? 1080,
      video_url: video ? mediaUrl(r.slug, "video") : "",
      poster_url: mediaUrl(r.slug, "poster"),
      downloads,
    };
  });
}
export async function publicFilms(theme?: string, offset = 0, limit = 24) {
  // Newest letter first, by its own date, so an older letter added later joins the previous ones; RLS hides drafts and letters scheduled for later.
  let q = publicClient()
    .from("films")
    .select("*")
    .order("letter_date", { ascending: false })
    .order("publish_at", { ascending: false })
    .order("id")
    .range(offset, offset + limit - 1);
  if (theme) q = q.contains("themes", [theme]);
  const { data, error } = await q;
  if (error) throw new Error("Unable to open Letters in Motion");
  return decorateFilms(data ?? []);
}
export async function publicFilm(slug: string) {
  const { data, error } = await publicClient()
    .from("films")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Unable to open this letter");
  return data ? (await decorateFilms([data]))[0] : null;
}
