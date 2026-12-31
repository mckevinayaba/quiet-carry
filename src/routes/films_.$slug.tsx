import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { BookOpen, Play } from "lucide-react";
import { AppLayout } from "@/components/app-layout";
import { FilmPlayer } from "@/components/films/film-player";
import { LetterActions } from "@/components/films/letter-actions";
import { DailyLetterSignup } from "@/components/daily-letter-signup";
import { filmOptions } from "@/lib/films/public.functions";
import { filmUrl, FILM_ORIGIN, durationLabel, letterDate, longDate } from "@/lib/films/types";
import { getNoteByCategorySlug } from "@/lib/note-data";
import { RouteErrorBoundary, NoteNotFound } from "@/components/route-error";
const INVITATION =
  "If this note found you at the right time, perhaps someone else needs it too. Send it quietly.";
export const Route = createFileRoute("/films_/$slug")({
  loader: async ({ context, params }) => {
    const film = await context.queryClient.ensureQueryData(filmOptions(params.slug));
    if (!film) throw notFound();
    return film;
  },
  errorComponent: RouteErrorBoundary,
  notFoundComponent: NoteNotFound,
  head: ({ loaderData: f }) =>
    f
      ? {
          links: [{ rel: "canonical", href: filmUrl(f.slug) }],
          meta: [
            { title: f.seo_title || `${f.title} | The Note You Needed Today` },
            { name: "description", content: f.seo_description || f.description || f.dedication },
            { property: "og:title", content: f.title },
            {
              property: "og:description",
              content: f.seo_description || f.description || f.dedication,
            },
            { property: "og:type", content: "article" },
            { property: "og:url", content: filmUrl(f.slug) },
            { property: "og:image", content: `${FILM_ORIGIN}${f.poster_url}` },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:image", content: `${FILM_ORIGIN}${f.poster_url}` },
          ],
          scripts: [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                ...(f.video_url
                  ? {
                      "@type": "VideoObject",
                      thumbnailUrl: [`${FILM_ORIGIN}${f.poster_url}`],
                      uploadDate: `${f.publication_date}T00:00:00+02:00`,
                      duration: `PT${f.duration}S`,
                      contentUrl: `${FILM_ORIGIN}${f.video_url}`,
                      transcript: f.letter,
                    }
                  : {
                      "@type": "Article",
                      headline: f.title,
                      image: [`${FILM_ORIGIN}${f.poster_url}`],
                      datePublished: `${f.publication_date}T00:00:00+02:00`,
                      articleBody: f.letter,
                    }),
                name: f.title,
                description: f.seo_description || f.description || f.dedication,
                ...(f.written_on ? { dateCreated: f.written_on } : {}),
                url: filmUrl(f.slug),
              }).replace(/</g, "\\u003c"),
            },
          ],
        }
      : { meta: [{ title: "Letter not found" }, { name: "robots", content: "noindex" }] },
  component: FilmPage,
});
function FilmPage() {
  const { slug } = Route.useParams();
  const invitation =
    slug === "the-numbers-that-became-prayers" || slug === "may-our-compassion-need-no-translation"
      ? "Perhaps this note is yours. Perhaps it belongs to someone you know.\n\nIf it reminds you of someone, send it quietly. ♡\n\nDiscover more notes for the things we carry quietly, or subscribe to receive our quiet letters directly in your inbox."
      : INVITATION;
  const { data: f } = useSuspenseQuery(filmOptions(slug));
  const [ended, setEnded] = useState(false);
  const player = useRef<{ play: () => void } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  if (!f) return null;
  const watch = () => {
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    player.current?.play();
  };
  return (
    <AppLayout className="space-y-14 pb-12">
      <header className="mx-auto max-w-3xl space-y-5 py-6 text-center">
        <Link to="/films" className="eyebrow-copy">
          Letters in Motion
        </Link>
        <h1 className="font-display text-5xl leading-tight sm:text-6xl">{f.title}</h1>
        {(f.category || f.themes.includes("A Personal Letter from Our Founder")) && (
          <p className="eyebrow-copy">{f.category || "A Personal Letter from Our Founder"}</p>
        )}
        {f.dedication && (
          <p className="font-display text-2xl text-muted-foreground">{f.dedication}</p>
        )}
        <p className="letter-written-on">
          {f.written_on ? "Originally written on " : "Published on "}
          <time dateTime={letterDate(f)}>{longDate(letterDate(f))}</time>
          {f.video_url && <> · {durationLabel(f.duration)}</>}
        </p>
        <div className="letter-views">
          {f.video_url && (
            <button type="button" className="pm-btn pm-btn-primary" onClick={watch}>
              <Play aria-hidden fill="currentColor" /> Watch the Note
            </button>
          )}
          <a className="pm-btn pm-btn-outline" href="#written-letter">
            <BookOpen aria-hidden /> Read the Note
          </a>
        </div>
      </header>
      <div className="mx-auto max-w-2xl scroll-mt-24" ref={stage}>
        <FilmPlayer film={f} eager controlRef={player} onEnded={() => setEnded(true)} />
      </div>
      <section className="mx-auto max-w-2xl space-y-5 text-center">
        {ended && (
          <div className="space-y-2">
            <h2 className="font-display text-3xl">
              Did someone cross your mind while reading this?
            </h2>
            <p className="whitespace-pre-line">{invitation}</p>
          </div>
        )}
        <LetterActions film={f} />
      </section>
      <article id="written-letter" className="film-letter mx-auto max-w-3xl">
        <p className="eyebrow-copy mb-8">The written letter</p>
        <h2 className="font-display text-4xl mb-6">{f.title}</h2>
        {f.dedication && <p className="mb-10 font-display text-2xl italic">{f.dedication}</p>}
        <div className="space-y-6 font-display text-[1.4rem] leading-[1.6] sm:text-2xl">
          {f.letter.split(/\n\n|\n(?=[^\n])/).map((paragraph, i) => (
            <p
              key={i}
              className={
                paragraph === "MAD ♡" || paragraph.startsWith("Merry Christmas")
                  ? "film-burgundy"
                  : f.signature_line && paragraph.trim() === f.signature_line.trim()
                    ? "letter-signature-line"
                    : ""
              }
            >
              {paragraph}
            </p>
          ))}
        </div>
        {!f.letter.includes(`FROM: ${f.receipt_from}`) && (
          <div className="film-receipt mt-12">
            <p className="eyebrow-copy mb-5">Emotional receipt</p>
            {[
              ["FROM", f.receipt_from],
              ["TO", f.receipt_to],
              ["DATE", f.receipt_date],
              ["TOTAL", f.receipt_total],
            ].map(([key, value]) => (
              <div key={key} className="grid grid-cols-[4rem_1fr] gap-3 py-2">
                <span>{key}:</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        )}
        {!f.letter.split("\n").some((paragraph) => paragraph.trim() === f.signature.trim()) && (
          <p className="mt-8 font-display text-2xl film-burgundy">{f.signature}</p>
        )}
        {!f.letter.includes("www.thenoteyouneeded.today") && (
          <p className="mt-3 text-sm text-muted-foreground">www.thenoteyouneeded.today</p>
        )}
        {f.video_url && (
          <button type="button" className="film-text-link mt-10" onClick={watch}>
            Watch the Note
          </button>
        )}
      </article>
      {f.related_notes.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-5">
          <h2 className="font-display text-3xl">Other words to sit beside you</h2>
          {f.related_notes.map((slug) => {
            const n = getNoteByCategorySlug(slug);
            return n ? (
              <Link
                key={slug}
                className="block film-text-link"
                to="/note/$categorySlug"
                params={{ categorySlug: slug }}
              >
                {n.title}
              </Link>
            ) : null;
          })}
        </section>
      )}
      <p className="mx-auto max-w-2xl whitespace-pre-line text-center font-display text-2xl">
        {invitation}
      </p>
      <nav className="letter-paths" aria-label="Where to go next">
        <Link className="film-text-link" to="/films">
          Explore More Notes
        </Link>
        <Link className="film-text-link" to="/feelings">
          Find a Note by Feeling
        </Link>
        <Link className="film-text-link" to="/create">
          Commission a Personal Note
        </Link>
      </nav>
      <DailyLetterSignup filmInvitation />
      <p className="text-center text-sm text-muted-foreground">
        For the words you want to keep a little longer.{" "}
        <Link className="film-text-link" to="/volume-1">
          Explore Volume 1
        </Link>
      </p>
    </AppLayout>
  );
}
