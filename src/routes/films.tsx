import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/app-layout";
import { LetterCard } from "@/components/films/film-feature";
import { filmsOptions } from "@/lib/films/public.functions";
import { FILM_THEMES, FILM_ORIGIN, letterDate, monthLabel, type Film } from "@/lib/films/types";
import { RouteErrorBoundary, NoteNotFound } from "@/components/route-error";
export const Route = createFileRoute("/films")({
  validateSearch: (s: Record<string, unknown>): { theme?: string; page?: number } => ({
    ...(typeof s["theme"] === "string" ? { theme: s["theme"] } : {}),
    ...(Number(s["page"]) > 0 ? { page: Math.floor(Number(s["page"])) } : {}),
  }),
  loaderDeps: ({ search }) => ({ theme: search.theme, page: search.page ?? 0 }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(filmsOptions(deps.theme, deps.page * 24)),
  errorComponent: RouteErrorBoundary,
  notFoundComponent: NoteNotFound,
  head: () => ({
    links: [{ rel: "canonical", href: `${FILM_ORIGIN}/films` }],
    meta: [
      { title: "Letters in Motion | The Note You Needed Today" },
      {
        name: "description",
        content:
          "Some words deserve to be felt as slowly as they were written. These are letters brought to life.",
      },
      { property: "og:title", content: "Letters in Motion" },
      {
        property: "og:description",
        content: "Some words deserve to be felt as slowly as they were written.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Films,
});
function Films() {
  const search = Route.useSearch();
  const { data } = useSuspenseQuery(filmsOptions(search.theme, (search.page ?? 0) * 24));
  // Newest first, gathered under the month each letter belongs to.
  const months: [string, Film[]][] = [];
  for (const film of data) {
    const month = monthLabel(letterDate(film));
    const group = months.find(([label]) => label === month);
    if (group) group[1].push(film);
    else months.push([month, [film]]);
  }
  return (
    <AppLayout className="space-y-16 pb-12">
      <header className="mx-auto max-w-2xl space-y-6 py-8 text-center">
        <p className="eyebrow-copy">A letter, brought to life</p>
        <h1 className="font-display text-5xl sm:text-7xl">Letters in Motion</h1>
        <p className="font-display text-2xl">
          Some words deserve to be felt as slowly as they were written.
        </p>
        <div className="space-y-3 text-base leading-8 text-muted-foreground">
          <p>
            There are things we struggle to explain, feelings we carry quietly and people we wish we
            knew how to reach.
          </p>
          <p>These are letters brought to life.</p>
          <p>Some are for you. Others will remind you of someone who needs them.</p>
        </div>
      </header>
      <section className="space-y-4">
        <h2 className="eyebrow-copy">Explore by Feeling</h2>
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          <Link to="/films" search={{}} className="film-text-link">
            All letters
          </Link>
          {FILM_THEMES.map((theme) => (
            <Link
              key={theme}
              to="/films"
              search={{ theme }}
              aria-current={search.theme === theme ? "page" : undefined}
              className="film-text-link"
            >
              {theme}
            </Link>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Looking by what you are carrying rather than by date?{" "}
          <Link className="film-text-link" to="/feelings">
            Find a note by feeling
          </Link>
        </p>
      </section>
      {data.length ? (
        <div className="space-y-14">
          {months.map(([month, films]) => (
            <section key={month} className="space-y-6" aria-label={month}>
              <h2 className="letter-month">{month}</h2>
              <div className="letter-grid">
                {films.map((f) => (
                  <LetterCard key={f.id} film={f} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p>No published letters in this feeling yet.</p>
          <Link className="film-text-link" to="/films" search={{}}>
            Return to all letters
          </Link>
        </div>
      )}
      <div className="flex gap-6">
        {(search.page ?? 0) > 0 && (
          <Link to="/films" search={{ theme: search.theme, page: (search.page ?? 0) - 1 }}>
            Previous letters
          </Link>
        )}
        {data.length === 24 && (
          <Link to="/films" search={{ theme: search.theme, page: (search.page ?? 0) + 1 }}>
            More letters
          </Link>
        )}
      </div>
    </AppLayout>
  );
}
