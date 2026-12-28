import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  validDuration,
  isPublished,
  FOUNDER_FILM_SLUG,
  editorialDate,
  longDate,
  letterDate,
  editorialToday,
  openingExcerpt,
  downloadDetails,
} from "../lib/films/types";
import { inspectStoredMp4, parseMovie } from "../lib/films/mp4";
test("90-second film boundary is inclusive", () => {
  assert.equal(validDuration(90), true);
  assert.equal(validDuration(90.001), false);
  assert.equal(validDuration(0), false);
  assert.equal(validDuration(NaN), false);
});
test("the supplied 7:11 founder letter is the only long-form publication exception", () => {
  assert.equal(validDuration(431.125, FOUNDER_FILM_SLUG), true);
  assert.equal(validDuration(432, FOUNDER_FILM_SLUG), true);
  assert.equal(validDuration(432.001, FOUNDER_FILM_SLUG), false);
  assert.equal(validDuration(431.125, "somewhere-this-christmas"), false);
  assert.equal(validDuration(431.125, "another-film"), false);
});
test("letters show their own date in the approved editorial formats", () => {
  assert.equal(editorialDate("2026-12-28"), "MONDAY · 28 DECEMBER 2026");
  assert.equal(longDate("2026-12-28"), "28 December 2026");
});
test("a confirmed creation date wins; a missing one is never invented", () => {
  assert.equal(
    letterDate({ written_on: "2026-12-20", publication_date: "2026-12-28" }),
    "2026-12-20",
  );
  assert.equal(letterDate({ written_on: null, publication_date: "2026-12-25" }), "2026-12-25");
});
test("the editorial day follows Africa/Johannesburg", () => {
  assert.equal(editorialToday(Date.parse("2026-12-27T21:59:59Z")), "2026-12-27");
  assert.equal(editorialToday(Date.parse("2026-12-27T22:00:00Z")), "2026-12-28");
});
test("the opening excerpt is the chosen one, else real words from the letter", () => {
  const letter =
    "The Note You Needed Today\nPublic letter · 28 December 2026\nA Title\nDear You,\nThis is the first real sentence of the letter.";
  assert.equal(
    openingExcerpt({ excerpt: " Chosen words. ", letter, title: "A Title" }),
    "Chosen words.",
  );
  assert.equal(
    openingExcerpt({ excerpt: "", letter, title: "A Title" }),
    "This is the first real sentence of the letter.",
  );
});
test("download details state only what is known about the file", () => {
  const base = {
    key: "download",
    kind: "film",
    label: "",
    url: "",
    filename: "",
    format: "MP4",
  } as const;
  assert.equal(
    downloadDetails({ ...base, width: 1080, height: 1080, duration: 431.15, bytes: 32263402 }),
    "MP4 · 1080 × 1080 · 7:11 · 30.8 MB",
  );
  assert.equal(
    downloadDetails({ ...base, width: null, height: null, duration: null, bytes: null }),
    "MP4",
  );
});
test("future and draft films are not public", () => {
  const now = Date.parse("2026-12-25T00:00:00Z");
  assert.equal(isPublished({ status: "published", publish_at: "2026-12-24T22:00:00Z" }, now), true);
  assert.equal(
    isPublished({ status: "published", publish_at: "2027-01-01T00:00:00Z" }, now),
    false,
  );
  assert.equal(isPublished({ status: "draft", publish_at: "2026-12-24T00:00:00Z" }, now), false);
});
test("malformed MP4 metadata is rejected", () => {
  assert.throws(() => parseMovie(new Uint8Array([1, 2, 3])));
});
test("unverifiable oversized media is rejected", async () => {
  await assert.rejects(inspectStoredMp4(async () => new Uint8Array(), 151 * 1024 * 1024));
});
