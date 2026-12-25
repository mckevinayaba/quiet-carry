import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { featureOptions } from "@/lib/films/public.functions";
import { FilmPlayer } from "./film-player";
import { FilmShare } from "./film-share";
import { Button } from "@/components/ui/button";
import type { Film } from "@/lib/films/types";
export function FilmEditorial({ film }: { film: Film }) {
  return (
    <section className="film-editorial">
      <div className="space-y-6">
        <p className="eyebrow-copy">LETTERS IN MOTION</p>
        <h2 className="font-display text-4xl leading-tight sm:text-5xl">{film.title}</h2>
        <div className="space-y-4 text-base leading-8 text-muted-foreground">
          {film.slug === "somewhere-this-christmas" ? (
            <>
              <p>
                Somewhere today, someone is experiencing the Christmas they always dreamed of.
                Somewhere else, someone is wishing they could have just one Christmas from the past.
              </p>
              <p className="text-foreground">This letter is for both of them.</p>
            </>
          ) : (
            <p>{film.dedication}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="note">
            <Link to="/films/$slug" params={{ slug: film.slug }}>
              Open Your Letter
            </Link>
          </Button>
          <FilmShare film={film} label="Send This to Someone" />
        </div>
      </div>
      <FilmPlayer film={film} />
    </section>
  );
}
export function HomepageFilm() {
  const { data } = useSuspenseQuery(featureOptions());
  return data ? <FilmEditorial film={data} /> : null;
}
