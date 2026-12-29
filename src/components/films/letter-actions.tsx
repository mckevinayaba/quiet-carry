import { Link } from "@tanstack/react-router";
import { BookOpen, Send } from "lucide-react";
import type { Film } from "@/lib/films/types";
import { FilmDownloadPanel } from "./film-download";
import { FilmSave } from "./film-save";
import { FilmShare } from "./film-share";

/** The same quiet actions wherever a letter appears. Watching sits beside its cover. */
export function LetterActions({
  film,
  sendLabel = "Send This Quietly",
}: {
  film: Film;
  sendLabel?: string;
}) {
  return (
    <div className="letter-actions">
      <Link
        className="letter-action"
        to="/films/$slug"
        params={{ slug: film.slug }}
        hash="written-letter"
      >
        <BookOpen aria-hidden /> Read the Note
      </Link>
      <FilmDownloadPanel film={film} />
      <FilmShare
        film={film}
        trigger={
          <button type="button" className="letter-action">
            <Send aria-hidden /> {sendLabel}
          </button>
        }
      />
      <FilmSave id={film.id} action />
    </div>
  );
}
