import { test } from "node:test";
import { strict as assert } from "node:assert";
import { featureActive, validDuration, isPublished, FOUNDER_FILM_SLUG } from "../lib/films/types";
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
test("Christmas feature ends at start of 1 January in South Africa", () => {
  const end = "2026-12-31T22:00:00Z";
  assert.equal(featureActive(null, end, Date.parse("2026-12-31T21:59:59Z")), true);
  assert.equal(featureActive(null, end, Date.parse(end)), false);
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
