import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Play } from "lucide-react";
import { FilmPlayer } from "./film-player";
import { LetterActions } from "./letter-actions";
import {
  durationLabel,
  editorialDate,
  letterDate,
  longDate,
  openingExcerpt,
  type Film,
} from "@/lib/films/types";

/** The newest published letter, directly beneath the homepage introduction. */
export function DailyFeature({ film, today }: { film: Film; today: string }) {
  const player = useRef<{ play: () => void } | null>(null);
  const art = useRef<HTMLDivElement>(null);
  const date = letterDate(film);
  const excerpt = openingExcerpt(film);
  // "Today's" is only said when the letter really is from today.
  const isToday = date === today;
  return (
    <section className="daily-feature" aria-labelledby="daily-title">
      <div className="daily-head">
        <h2 className="daily-heading">The Note You Needed Today</h2>
        <p className="daily-date">
          <time dateTime={date}>{editorialDate(date)}</time>
        </p>
        <h3 id="daily-title">{film.title}</h3>
        {film.category && <p className="daily-category">{film.category}</p>}
      </div>
      <div className="daily-art" ref={art}>
        <FilmPlayer film={film} overlay controlRef={player} />
      </div>
      <div className="daily-body">
        <span className="daily-rule" aria-hidden />
        {excerpt && <p className="daily-excerpt">{excerpt}</p>}
        {film.description.split("\n\n").map((p) => (
          <p key={p} className="daily-description">
            {p}
          </p>
        ))}
        <div className="daily-primary">
          {film.video_url ? (
            <a
              className="pm-btn pm-btn-primary"
              href={`/films/${film.slug}`}
              onClick={(e) => {
                if (!player.current) return;
                e.preventDefault();
                art.current?.scrollIntoView({ block: "center", behavior: "smooth" });
                player.current.play();
              }}
            >
              <Play aria-hidden fill="currentColor" />
              {isToday ? "Watch Today’s Letter" : "Watch the Letter"}
            </a>
          ) : (
            <Link
              className="pm-btn pm-btn-primary"
              to="/films/$slug"
              params={{ slug: film.slug }}
              hash="written-letter"
            >
              {isToday ? "Read Today’s Letter" : "Read the Letter"} <ArrowRight aria-hidden />
            </Link>
          )}
          {film.video_url && (
            <span>{durationLabel(film.duration)} · Sound begins when you press play.</span>
          )}
        </div>
        <LetterActions film={film} sendLabel="Send This Quietly" />
      </div>
    </section>
  );
}

/** A letter in a list: complete cover, title and its own date. */
export function LetterCard({ film }: { film: Film }) {
  return (
    <Link className="letter-card" to="/films/$slug" params={{ slug: film.slug }}>
      <span className="artwork-square">
        <img
          src={film.poster_url}
          alt={`${film.title} cover`}
          width={1080}
          height={1080}
          loading="lazy"
        />
      </span>
      <span className="letter-card-body">
        <span className="letter-card-title">{film.title}</span>
        <time dateTime={letterDate(film)}>{longDate(letterDate(film))}</time>
        <span className="letter-card-kind">
          {film.video_url ? `Film · ${durationLabel(film.duration)}` : "Written letter"}
        </span>
      </span>
    </Link>
  );
}

export function PreviousLetters({ films }: { films: Film[] }) {
  if (!films.length) return null;
  return (
    <section className="pm-section previous-letters" aria-labelledby="previous-letters-heading">
      <div className="section-heading">
        <div>
          <h2 id="previous-letters-heading">Previous Letters</h2>
          <p>Every letter stays here, at its own permanent page.</p>
        </div>
        <Link className="pm-btn pm-btn-text" to="/films">
          Explore all letters <ArrowRight aria-hidden />
        </Link>
      </div>
      <div className="letter-grid">
        {films.map((film) => (
          <LetterCard key={film.id} film={film} />
        ))}
      </div>
    </section>
  );
}
