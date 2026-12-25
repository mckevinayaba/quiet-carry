import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mediaUrl, type Film } from "./types";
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
export async function decorateFilms(
  rows: Database["public"]["Tables"]["films"]["Row"][],
): Promise<Film[]> {
  // Only media attached to already-authorised public/admin film rows is projected.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ids = rows.map((r) => r.video_id).filter((id): id is string => !!id);
  const { data, error } = ids.length
    ? await supabaseAdmin.from("film_media").select("id,duration,width,height").in("id", ids)
    : { data: [], error: null };
  if (error) throw new Error("Unable to load film metadata");
  return rows.map((r) => {
    const m = data?.find((m) => m.id === r.video_id);
    return {
      ...r,
      duration: Number(m?.duration ?? 0),
      width: m?.width ?? 1080,
      height: m?.height ?? 1080,
      video_url: mediaUrl(r.slug, "video"),
      poster_url: mediaUrl(r.slug, "poster"),
    };
  });
}
export async function publicFilms(theme?: string, offset = 0) {
  let q = publicClient()
    .from("films")
    .select("*")
    .order("publication_date", { ascending: false })
    .order("id")
    .range(offset, offset + 23);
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
export async function publicFeature() {
  const client = publicClient();
  const { data, error } = await client.from("film_feature").select("*").eq("id", 1).single();
  if (error) throw new Error("Unable to load featured letter");
  const { featureActive } = await import("./types");
  if (!data?.film_id || !featureActive(data.starts_at, data.ends_at)) return null;
  const { data: film, error: filmError } = await client
    .from("films")
    .select("*")
    .eq("id", data.film_id)
    .maybeSingle();
  if (filmError) throw new Error("Unable to load featured letter");
  return film ? (await decorateFilms([film]))[0] : null;
}
