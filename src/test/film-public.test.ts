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
test("the published founder letter is public and its keepsakes download as real files", async () => {
  const slug = "when-the-one-who-always-has-words-has-none";
  const video = await fetch(`${origin}/api/films/${slug}/video`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(video.status, 206);
  assert.equal((await video.arrayBuffer()).byteLength, 32);
  const poster = await fetch(`${origin}/api/films/${slug}/poster`);
  assert.equal(poster.status, 200);
  const download = await fetch(`${origin}/api/films/${slug}/download`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(download.status, 206);
  assert.match(
    download.headers.get("content-disposition") ?? "",
    /^attachment; filename=".+\.mp4"$/,
  );
  await download.arrayBuffer();
  const cover = await fetch(`${origin}/api/films/${slug}/cover`, { method: "HEAD" });
  assert.equal(cover.status, 200);
  assert.match(cover.headers.get("content-disposition") ?? "", /-cover\.jpg"$/);
  const page = await fetch(`${origin}/films/${slug}`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /When the One Who Always Has Words Has None/);
});
test("download editions that do not exist are never offered", async () => {
  const r = await fetch(
    `${origin}/api/films/somewhere-this-christmas/edition-00000000-0000-4000-8000-000000000000`,
  );
  assert.equal(r.status, 404);
});
test("the newest published letter leads the homepage with its date and opening words", async () => {
  const html = await (await fetch(`${origin}/`)).text();
  const title = html.indexOf("When the One Who Always Has Words Has None</h3>");
  assert.ok(title > 0);
  // The introduction opens the page and today's letter follows directly beneath it.
  const intro = html.indexOf("more than a message.</em></h1>");
  const heading = html.indexOf("The Note You Needed Today</h2>");
  assert.ok(intro > 0 && heading > intro && title > heading);
  assert.match(html, /Find the note you need/);
  assert.match(html, /Create a personal note/);
  assert.match(html, /MONDAY · 28 DECEMBER 2026/);
  assert.match(html, /For once, I do not know what to say\./);
  assert.ok(html.indexOf("Previous Letters") > title);
  assert.match(html, /Somewhere, This Christmas/);
});
test("an older letter added later joins Previous Letters without replacing the newest", async () => {
  const html = await (await fetch(`${origin}/`)).text();
  assert.ok(html.indexOf("When the One Who Always Has Words Has None</h3>") > 0);
  const previous = html.indexOf("Previous Letters");
  const remembers = html.indexOf("I Hope Someone Remembers", previous);
  assert.ok(previous > 0 && remembers > previous);
  assert.ok(html.indexOf("Somewhere, This Christmas", previous) > remembers);
  const page = await (await fetch(`${origin}/films/i-hope-someone-remembers`)).text();
  assert.match(page, /Originally written on (<!-- -->)?<time[^>]*>26 December 2026/);
  assert.match(page, /DATE: The day you remember that you matter, too\./);
  const film = await fetch(`${origin}/api/films/i-hope-someone-remembers/download`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(film.status, 206);
  assert.match(film.headers.get("content-range") ?? "", /\/7743814$/);
  await film.arrayBuffer();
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
