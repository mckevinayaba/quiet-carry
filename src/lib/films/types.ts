import type { Database } from "@/integrations/supabase/types";
export type Film = Database["public"]["Tables"]["films"]["Row"] & {
  duration: number;
  width: number;
  height: number;
  video_url: string;
  poster_url: string;
};
export const FILM_THEMES = [
  "Love",
  "Grief",
  "Healing",
  "Family",
  "Marriage",
  "Friendship",
  "Heartbreak",
  "Loneliness",
  "Hope",
  "Forgiveness",
  "Silent Struggles",
  "New Beginnings",
  "Special Occasions",
] as const;
export const FILM_ORIGIN = "https://thenoteyouneeded.today";
export const mediaUrl = (slug: string, kind: "video" | "poster" | "download") =>
  `/api/films/${slug}/${kind}`;
export const filmUrl = (slug: string) => `${FILM_ORIGIN}/films/${slug}`;
export function featureActive(starts: string | null, ends: string | null, now = Date.now()) {
  return (!starts || Date.parse(starts) <= now) && (!ends || Date.parse(ends) > now);
}
export function validDuration(seconds: number) {
  return Number.isFinite(seconds) && seconds > 0 && seconds <= 90;
}
export function isPublished(film: { status: string; publish_at: string }, now = Date.now()) {
  return film.status === "published" && Date.parse(film.publish_at) <= now;
}
export function durationLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
