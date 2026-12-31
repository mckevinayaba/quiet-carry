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
  const title = html.indexOf("May Our Compassion Need No Translation</h3>");
  assert.ok(title > 0);
  // The introduction opens the page and the newest note follows directly beneath it.
  const intro = html.indexOf("more than a message.</em></h1>");
  const heading = html.indexOf("The Note You Needed Today</h2>");
  assert.ok(intro > 0 && heading > intro && title > heading);
  assert.match(html, /Find the note you need/);
  assert.match(html, /Create a personal note/);
  assert.match(html, /FRIDAY · 1 JANUARY 2027/);
  assert.match(html, /A child crying for their mother sounds the same in every language\./);
  for (const action of [
    "Watch the Note",
    "Read the Note",
    "Download",
    "Send This Quietly",
    "Explore More Notes",
  ])
    assert.ok(html.includes(action), action);
  const previous = html.indexOf("Previous Letters");
  assert.ok(previous > title);
  // Earlier features move into the archive, newest first, and keep their own pages.
  const numbers = html.indexOf("The Numbers That Became Prayers", previous);
  const founder = html.indexOf("When the One Who Always Has Words Has None", previous);
  const noticed = html.indexOf("Someone Noticed", previous);
  assert.ok(numbers > previous && noticed > numbers && founder > noticed);
  assert.ok(founder > previous && html.indexOf("Somewhere, This Christmas", previous) > founder);
});
test("Someone Noticed is readable as text with its emphasised sentence, emotional date and logo cover", async () => {
  const page = await (await fetch(`${origin}/films/someone-noticed`)).text();
  assert.match(
    page,
    /class="letter-signature-line"[^>]*>Some people do not need advice\. They need one sentence that proves someone noticed\.</,
  );
  assert.match(page, /DATE: When being heard became more important than being advised\./);
  assert.match(page, /Published on (<!-- -->)?<time[^>]*>29 December 2026/);
  assert.match(
    page,
    /og:image" content="https:\/\/thenoteyouneeded\.today\/api\/films\/someone-noticed\/poster"/,
  );
  assert.match(page, /perhaps someone else needs it too\. Send it quietly\./);
  const film = await fetch(`${origin}/api/films/someone-noticed/download`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(film.status, 206);
  assert.match(film.headers.get("content-range") ?? "", /\/15334945$/);
  await film.arrayBuffer();
  // The logo is the cover for a letter without its own supplied cover.
  for (const slug of ["someone-noticed", "i-hope-someone-remembers"]) {
    const cover = await fetch(`${origin}/api/films/${slug}/poster`);
    assert.equal(cover.status, 200);
    assert.equal((await cover.arrayBuffer()).byteLength, 951006);
  }
});
test("The Numbers That Became Prayers is public with its approved receipt, related notes and original download", async () => {
  const slug = "the-numbers-that-became-prayers";
  const response = await fetch(`${origin}/films/${slug}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Published on (<!-- -->)?<time[^>]*>30 December 2026/);
  assert.match(html, /DATE: The morning hope was all you had left to refresh\./);
  assert.match(html, /TOTAL: A human worth no bank balance could measure\./);
  assert.match(
    html,
    /class="letter-signature-line"[^>]*>I hope you heal from the bank balance you refreshed like hope had a reload button\.</,
  );
  assert.match(html, /href="\/note\/money-that-never-stretched"/);
  assert.match(html, /You Were Not Careless/);
  assert.match(html, /When Shame Got There First/);
  assert.match(html, /Perhaps this note is yours\. Perhaps it belongs to someone you know\./);
  const film = await fetch(`${origin}/api/films/${slug}/download`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(film.status, 206);
  assert.match(film.headers.get("content-range") ?? "", /\/15723837$/);
  assert.match(
    film.headers.get("content-disposition") ?? "",
    /attachment; filename="the-numbers-that-became-prayers\.mp4"/,
  );
  assert.equal((await film.arrayBuffer()).byteLength, 32);
});
test("an older letter added later takes its dated place among earlier letters without replacing the newest", async () => {
  // The homepage lists the three letters before today's; every letter stays in the archive.
  const html = await (await fetch(`${origin}/films`)).text();
  const founder = html.indexOf("When the One Who Always Has Words Has None");
  const remembers = html.indexOf("I Hope Someone Remembers", founder);
  assert.ok(founder > 0 && remembers > founder);
  assert.ok(html.indexOf("Somewhere, This Christmas", remembers) > remembers);
  assert.ok(html.indexOf("May Our Compassion Need No Translation") < founder);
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
test("May Our Compassion Need No Translation is public with its exact receipt, cover and both original films", async () => {
  const slug = "may-our-compassion-need-no-translation";
  const response = await fetch(`${origin}/films/${slug}`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Published on (<!-- -->)?<time[^>]*>1 January 2027/);
  assert.match(html, /DATE: When compassion stops asking where you come from\./);
  assert.match(html, /TOTAL: A humanity worthy of its name\./);
  assert.match(html, /Happy New Year, 2027\./);
  assert.match(html, /Perhaps this note is yours\. Perhaps it belongs to someone you know\./);
  assert.match(
    html,
    /og:image" content="https:\/\/thenoteyouneeded\.today\/api\/films\/may-our-compassion-need-no-translation\/poster"/,
  );
  const cover = await fetch(`${origin}/api/films/${slug}/poster`);
  assert.equal((await cover.arrayBuffer()).byteLength, 767755);
  const film = await fetch(`${origin}/api/films/${slug}/download`, {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(film.status, 206);
  assert.match(film.headers.get("content-range") ?? "", /\/15599607$/);
  await film.arrayBuffer();
  // The vertical version is an extra download of this one note, not a second note.
  const edition =
    /\/api\/films\/may-our-compassion-need-no-translation\/edition-[0-9a-f-]{36}/.exec(html)?.[0];
  assert.ok(edition);
  const vertical = await fetch(`${origin}${edition}`, { headers: { Range: "bytes=0-31" } });
  assert.equal(vertical.status, 206);
  assert.match(vertical.headers.get("content-range") ?? "", /\/9186674$/);
  assert.match(
    vertical.headers.get("content-disposition") ?? "",
    /filename="may-our-compassion-need-no-translation-vertical\.mp4"/,
  );
  await vertical.arrayBuffer();
});
