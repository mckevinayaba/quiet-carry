import { test } from "node:test";
import { strict as assert } from "node:assert";
const origin = "http://localhost:8080";
test("published original film supports byte ranges", async () => {
  const r = await fetch(`${origin}/api/films/somewhere-this-christmas/video`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(r.status, 206);
  assert.equal((await r.arrayBuffer()).byteLength, 32);
  assert.match(r.headers.get("content-range") ?? "", /^bytes 0-31\//);
});
test("disabled or unpublished downloads are not exposed", async () => {
  const r = await fetch(`${origin}/api/films/qa-temporary-film/download`);
  assert.equal(r.status, 404);
});
test("the published founder letter is public while its download stays closed", async () => {
  const slug = "when-the-one-who-always-has-words-has-none";
  const video = await fetch(`${origin}/api/films/${slug}/video`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(video.status, 206);
  assert.equal((await video.arrayBuffer()).byteLength, 32);
  const poster = await fetch(`${origin}/api/films/${slug}/poster`);
  assert.equal(poster.status, 200);
  const download = await fetch(`${origin}/api/films/${slug}/download`);
  assert.equal(download.status, 404);
  const page = await fetch(`${origin}/films/${slug}`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /When the One Who Always Has Words Has None/);
});
test("unknown media paths never expose files", async () => {
  const r = await fetch(`${origin}/api/films/somewhere-this-christmas/secret`);
  assert.equal(r.status, 404);
});
test("film page exposes approved structured transcript without JavaScript", async () => {
  const r = await fetch(`${origin}/films/somewhere-this-christmas`);
  const html = await r.text();
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /Somewhere, This Christmas \| The Note You Needed Today/);
  assert.match(html, /MAD ♡/);
});
