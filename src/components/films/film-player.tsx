import { useImperativeHandle, useRef, useState, type RefObject } from "react";
import { Play } from "lucide-react";
import { useHydrated } from "@tanstack/react-router";
import type { Film } from "@/lib/films/types";
import { ArtworkPreview } from "@/components/artwork-preview";
import { Button } from "@/components/ui/button";
export function FilmPlayer({
  film,
  onEnded,
  overlay = false,
  controlRef,
  eager = false,
}: {
  film: Film;
  onEnded?: () => void;
  /** Shows one round play button over the cover instead of the row of controls. */
  overlay?: boolean;
  /** Lets a button elsewhere on the page start this letter. */
  controlRef?: RefObject<{ play: () => void } | null>;
  /** The first thing a visitor sees: load the cover at high priority. */
  eager?: boolean;
}) {
  const hydrated = useHydrated();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false),
    [error, setError] = useState(""),
    [immersive, setImmersive] = useState(false),
    [loading, setLoading] = useState(false);
  async function play() {
    if (!film.video_url) return;
    setStarted(true);
    setLoading(true);
    setError("");
    try {
      await video.current?.play();
    } catch {
      setError("This letter could not play. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  useImperativeHandle(controlRef, () => ({ play: () => void play() }));
  // A written letter without a film shows its complete cover instead of a player.
  if (!film.video_url)
    return (
      <ArtworkPreview
        eager={eager}
        src={film.poster_url}
        alt={`${film.title} complete original cover`}
        title={`${film.title} cover`}
      />
    );
  return (
    <div className={immersive ? "film-immersive" : "space-y-3"}>
      {immersive && (
        <Button variant="paper" onClick={() => setImmersive(false)}>
          Close immersive view
        </Button>
      )}
      <div className="film-player" style={{ aspectRatio: `${film.width}/${film.height}` }}>
        {!started && (
          <img
            className="film-cover"
            src={film.poster_url}
            alt=""
            width={film.width}
            height={film.height}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : "auto"}
          />
        )}
        <video
          ref={video}
          aria-label={`${film.title} film`}
          src={film.video_url}
          poster={film.poster_url}
          controls={started}
          preload="none"
          playsInline
          onPlaying={() => setLoading(false)}
          onWaiting={() => setLoading(true)}
          onError={() => {
            setError("This letter could not load. Check your connection and try again.");
            setLoading(false);
          }}
          onEnded={onEnded}
        />
        {overlay && !started && (
          <button
            type="button"
            className="pm-play"
            aria-label={`Play ${film.title}`}
            disabled={!hydrated || !film.video_url}
            onClick={play}
          >
            <Play aria-hidden fill="currentColor" />
          </button>
        )}
      </div>
      <ArtworkPreview
        compact
        src={film.poster_url}
        alt={`${film.title} complete original cover`}
        title={`${film.title} cover`}
      />
      <div className={overlay ? "hidden" : "flex flex-wrap items-center gap-3"}>
        {!started && (
          <Button variant="note" disabled={!hydrated || !film.video_url} onClick={play}>
            Watch the Letter
          </Button>
        )}
        <Button
          variant="paper"
          disabled={!hydrated || !film.video_url}
          onClick={() => {
            if (video.current) video.current.currentTime = 0;
            void play();
          }}
        >
          Watch Again
        </Button>
        {!immersive && (
          <button type="button" className="film-text-link" onClick={() => setImmersive(true)}>
            Immersive viewing
          </button>
        )}
        <span className="text-xs text-muted-foreground">Sound begins when you press play.</span>
      </div>
      {loading && (
        <p role="status" className={overlay ? "text-sm" : "text-sm text-muted-foreground"}>
          Loading your letter…
        </p>
      )}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <Button
            variant="paper"
            onClick={() => {
              video.current?.load();
              void play();
            }}
          >
            Retry playback
          </Button>
        </div>
      )}
    </div>
  );
}
