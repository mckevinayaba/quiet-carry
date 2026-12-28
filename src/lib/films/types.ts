import type { Database } from "@/integrations/supabase/types";
export type Film = Database["public"]["Tables"]["films"]["Row"] & {
  duration: number;
  width: number;
  height: number;
  /** Empty when the letter was published without a film. */
  video_url: string;
  poster_url: string;
  /** Only files that really exist and may be downloaded publicly. */
  downloads: FilmDownload[];
};
export type FilmDownload = {
  key: string;
  kind: "film" | "vertical" | "chapter" | "image" | "cover";
  label: string;
  url: string;
  filename: string;
  format: string;
  width: number | null;
  height: number | null;
  duration: number | null;
  bytes: number | null;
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
export const mediaUrl = (slug: string, kind: string) => `/api/films/${slug}/${kind}`;
export const filmUrl = (slug: string) => `${FILM_ORIGIN}/films/${slug}`;
export const FOUNDER_FILM_SLUG = "when-the-one-who-always-has-words-has-none";
export const FOUNDER_FILM_MAX_SECONDS = 432;
export function validDuration(seconds: number, slug?: string) {
  const maximum = slug === FOUNDER_FILM_SLUG ? FOUNDER_FILM_MAX_SECONDS : 90;
  return Number.isFinite(seconds) && seconds > 0 && seconds <= maximum;
}
export function isPublished(film: { status: string; publish_at: string }, now = Date.now()) {
  return film.status === "published" && Date.parse(film.publish_at) <= now;
}
export function durationLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** The letter's own date: the confirmed creation date, else its publication date. */
export const letterDate = (film: { written_on: string | null; publication_date: string }) =>
  film.written_on ?? film.publication_date;
const atNoon = (iso: string) => new Date(`${iso}T12:00:00Z`);
/** 28 December 2026 */
export function longDate(iso: string) {
  return atNoon(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
/** MONDAY · 28 DECEMBER 2026 */
export function editorialDate(iso: string) {
  const weekday = atNoon(iso).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  return `${weekday} · ${longDate(iso)}`.toUpperCase();
}
/** December 2026 */
export function monthLabel(iso: string) {
  return atNoon(iso).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
/** Today's calendar date in the editorial timezone (Africa/Johannesburg, UTC+2, no DST). */
export function editorialToday(now = Date.now()) {
  return new Date(now + 2 * 3600 * 1000).toISOString().slice(0, 10);
}
export function bytesLabel(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
/** Real details only: anything unknown is left out rather than guessed. */
export function downloadDetails(d: FilmDownload) {
  return [
    d.format,
    d.width && d.height ? `${d.width} × ${d.height}` : "",
    d.duration ? durationLabel(d.duration) : "",
    d.bytes ? bytesLabel(d.bytes) : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
/** The chosen excerpt, else the letter's first real sentence — never invented words. */
export function openingExcerpt(film: { excerpt: string; letter: string; title: string }) {
  if (film.excerpt.trim()) return film.excerpt.trim();
  const line = film.letter
    .split("\n")
    .map((l) => l.trim())
    .find(
      (l) =>
        l.length > 24 &&
        l !== film.title &&
        l !== "The Note You Needed Today" &&
        !l.startsWith("Public letter"),
    );
  return line ?? "";
}
