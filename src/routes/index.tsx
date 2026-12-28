import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Smartphone } from "lucide-react";
import { AppLayout } from "@/components/app-layout";
import { useAppModals } from "@/components/app-modals";
import { QuietLetterForm } from "@/components/daily-letter-signup";
import { DailyFeature, PreviousLetters } from "@/components/films/film-feature";
import { NoteNotFound, RouteErrorBoundary } from "@/components/route-error";
import { StudioFormats } from "@/components/studio-formats";
import { ShareNote } from "@/components/share-note";
import { Button } from "@/components/ui/button";
import { latestLettersOptions } from "@/lib/films/public.functions";
import { FILM_ORIGIN, openingExcerpt } from "@/lib/films/types";
import { categories, featuredNote, volumeOneSelarUrl } from "@/lib/note-data";
import { VOLUME1_CONTENTS } from "@/data/volume1";
import {
  sampleLetterSlug,
  studioArtwork,
  studioShareImage,
  studioPublicSample,
} from "@/lib/studio";
import { getKeptNotes, keepNote, registerMeaningfulGuestAction } from "@/lib/note-storage";
import { isStandalone } from "@/lib/pwa-install";
import { trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(latestLettersOptions()),
  notFoundComponent: NoteNotFound,
  errorComponent: RouteErrorBoundary,
  head: ({ loaderData }) => {
    const latest = loaderData?.letters[0];
    const description = latest
      ? `${latest.title}. ${openingExcerpt(latest)}`
      : "Find words for what you carry quietly. Discover private notes, letters in motion and a personal writing studio.";
    const image = latest ? `${FILM_ORIGIN}${latest.poster_url}` : studioShareImage;
    return {
      links: [
        { rel: "canonical", href: "https://thenoteyouneeded.today/" },
        ...(latest
          ? [
              {
                rel: "preload",
                as: "image",
                href: latest.poster_url,
                fetchPriority: "high" as const,
              },
            ]
          : []),
      ],
      meta: [
        { title: "The Note You Needed Today — Today’s letter, and words for what you carry" },
        { name: "description", content: description },
        { property: "og:title", content: "The Note You Needed Today" },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "https://thenoteyouneeded.today/" },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: image },
      ],
    };
  },
  component: HomePage,
});
function HomePage() {
  const sampleFilm = studioPublicSample;
  const { data } = useSuspenseQuery(latestLettersOptions());
  const latest = data.letters[0];
  return (
    <AppLayout className="premium-page premium-home">
      {latest ? (
        <DailyFeature film={latest} today={data.today} />
      ) : (
        <section className="daily-empty">
          <h1>The Note You Needed Today</h1>
          <p>Words for what you carry quietly.</p>
          <Link className="pm-btn pm-btn-primary" to="/feelings">
            Find the note you need <ArrowRight aria-hidden />
          </Link>
        </section>
      )}

      <PreviousLetters films={data.letters.slice(1)} />

      <section className="pm-section">
        <div className="section-heading">
          <div>
            <h2>What are you carrying today?</h2>
            <p>There is a place here for the things you have not found the words for.</p>
          </div>
          <Link className="pm-btn pm-btn-text" to="/feelings">
            See all feelings <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className="pm-feeling-grid">
          {categories.slice(0, 6).map((c) => (
            <Link
              key={c.slug}
              to="/note/$categorySlug"
              params={{ categorySlug: c.slug }}
              className="pm-feeling"
            >
              <h3>{c.title}</h3>
              <p>{c.subtitle}</p>
              <ArrowRight size={20} aria-hidden />
            </Link>
          ))}
        </div>
        <p className="studio-availability">
          Reading is free. No account needed. Keep a note, send it quietly, or write from it
          privately.
        </p>
      </section>

      <StudioFormats sampleFilm={sampleFilm} />

      <section className="pm-section pm-quiet-split">
        <article className="pm-quiet-card">
          <h3>A quiet note each morning.</h3>
          <p>
            Not a feed. Not a notification asking for your attention. Just a quiet letter to meet
            you where you are.
          </p>
          <div className="pm-quiet-form">
            <QuietLetterForm />
          </div>
        </article>
        <article className="pm-quiet-card on-dark">
          <h3>When words matter at work.</h3>
          <p>
            Recognition films and personal letters for people whose contributions deserve to be
            remembered.
          </p>
          <Link className="pm-btn pm-btn-light" to="/organisations">
            For organisations <ArrowRight aria-hidden />
          </Link>
        </article>
      </section>

      <section className="pm-band">
        <div className="pm-section pm-collection">
          <img
            src={studioArtwork.collection}
            alt="A collection of handcrafted letters tied together with twine, with a burgundy maker seal"
            width={1024}
            height={1024}
            loading="lazy"
          />
          <div>
            <p className="editorial-eyebrow">Volume 1</p>
            <h2>Words to return to.</h2>
            <p>
              Fifteen notes across five emotional chapters. A quiet collection, written to be kept
              rather than scrolled past.
            </p>
            <ul className="pm-feature-list">
              <li>15 emotional notes, five chapters and private letters</li>
              <li>Journal prompts and quiet sharing captions</li>
              <li>Private digital collection, no subscription</li>
            </ul>
            <div className="pm-buttons">
              <span className="pm-price">R149</span>
              <Link className="pm-btn pm-btn-primary" to="/volume-1">
                Explore Volume 1 <ArrowRight aria-hidden />
              </Link>
            </div>
            <div className="pm-collection-more">
              <a
                className="editorial-link"
                href={volumeOneSelarUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("volume1_purchase_clicked", { source: "homepage" })}
              >
                Get Volume 1 — R149 <ArrowUpRight size={16} aria-hidden />
              </a>
              <Link className="editorial-link" to="/volume-1/preview">
                Read a free note <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <p className="pm-chapters">{VOLUME1_CONTENTS.join(" · ")}</p>
          </div>
        </div>
      </section>

      <section className="pm-section pm-giving">
        <div className="giving-section">
          <div>
            <p className="editorial-eyebrow">From you, to someone</p>
            <h2>
              Some words are better
              <br />
              when they’re passed on.
            </h2>
            <p>
              Send a free note quietly, or give Volume 1. You share it through your own chosen
              channel.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link className="editorial-link" to="/pay-forward">
                Pay a Note Forward <ArrowRight size={16} aria-hidden />
              </Link>
              <Link className="editorial-link" to="/gift">
                Give Volume 1 <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>
          <ShareNote
            noteTitle="The Note You Needed Today"
            wallpaperLine="Find words for what you carry quietly."
            caption="Some feelings deserve more than a message.\nFind words for what you carry quietly.\nhttps://thenoteyouneeded.today"
            url="https://thenoteyouneeded.today"
            context="homepage"
          />
        </div>
      </section>

      <section>
        <div className="pm-hero on-dark">
          <div className="pm-hero-content">
            <h2>
              Some feelings deserve <em>more than a message.</em>
            </h2>
            <p>
              Find words for what you carry quietly. Or give someone you love a note, a deeply
              personal letter or a cinematic film they can keep.
            </p>
            <div className="pm-buttons">
              <Link className="pm-btn pm-btn-light" to="/feelings">
                Find the note you need <ArrowRight aria-hidden />
              </Link>
              <Link className="pm-btn pm-btn-outline" to="/create">
                Create a personal note <ArrowUpRight aria-hidden />
              </Link>
            </div>
          </div>
          <div className="pm-hero-image">
            <img
              src={studioArtwork.envelope}
              alt="A handmade parchment envelope sealed with burgundy MAD wax, resting on stitched midnight navy fabric"
              width={768}
              height={960}
              loading="lazy"
            />
          </div>
        </div>
        <ul className="pm-trust">
          <li>Private by design</li>
          <li>Your words, your approval</li>
          <li>Made to be kept</li>
        </ul>
      </section>

      <section className="pm-final">
        <div>
          <h3>Imagine receiving a letter like this.</h3>
          <p>See the private envelope experience before creating your own.</p>
        </div>
        <Link
          className="pm-btn pm-btn-primary"
          to="/films/$slug"
          params={{ slug: sampleLetterSlug }}
        >
          Open a sample letter <ArrowUpRight aria-hidden />
        </Link>
      </section>

      <section className="pm-more">
        <TodayPreview />
        <div className="studio-enquiry">
          <p className="editorial-eyebrow">A quiet conversation</p>
          <h2>Something thoughtful in mind?</h2>
          <p>
            For general studio questions and thoughtful gifting enquiries, write to us. Please keep
            private stories and recipient details out of your enquiry for now.
          </p>
          <a className="editorial-link" href="mailto:hello@thenoteyouneeded.today">
            hello@thenoteyouneeded.today <ArrowRight size={16} aria-hidden />
          </a>
        </div>
        <AddToPhone />
      </section>
    </AppLayout>
  );
}
function TodayPreview() {
  const [kept, setKept] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    setKept(getKeptNotes().some((n) => n.noteId === featuredNote.id));
  }, []);
  const keep = () => {
    if (!kept) {
      keepNote(featuredNote);
      setKept(true);
      trackEvent("note_kept", { noteId: featuredNote.id });
      registerMeaningfulGuestAction();
    }
    setMessage("Kept privately in your Shelf.");
  };
  return (
    <div className="today-editorial">
      <div>
        <p className="editorial-eyebrow">Today’s Note</p>
        <h2>
          A little room for
          <br />
          what stays unsaid.
        </h2>
        <p>One note from the quiet library. Read it, keep it, or begin your own words.</p>
        <Link className="editorial-link" to="/today">
          Read today’s note <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <article className="today-paper">
        <p className="editorial-eyebrow">The Note You Needed Today</p>
        <h3>{featuredNote.title}</h3>
        <p className="today-excerpt">{featuredNote.mainText}</p>
        <Link
          className="editorial-link"
          to="/note/$categorySlug"
          params={{ categorySlug: featuredNote.categorySlug }}
        >
          Open the full note <ArrowRight size={16} aria-hidden />
        </Link>
        <div className="today-actions">
          <Button variant="paper" onClick={keep}>
            {kept ? "Kept in Shelf" : "Keep this Note"}
          </Button>
          <Button asChild variant="paper">
            <Link to="/write/$categorySlug" params={{ categorySlug: featuredNote.categorySlug }}>
              Write from This
            </Link>
          </Button>
          <ShareNote
            noteTitle={featuredNote.title}
            wallpaperLine={featuredNote.hookLine || featuredNote.shareExcerpt || ""}
            caption={featuredNote.longCaption || featuredNote.shortCaption || ""}
            url={`https://thenoteyouneeded.today/note/${featuredNote.categorySlug}`}
            context="homepage"
          />
        </div>
        {message && (
          <p role="status">
            {message}{" "}
            <Link className="editorial-link" to="/shelf">
              View in Shelf
            </Link>
          </p>
        )}
      </article>
    </div>
  );
}
function AddToPhone() {
  const { openInstallPrompt } = useAppModals();
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    setStandalone(isStandalone());
  }, []);
  return standalone ? null : (
    <div className="phone-invitation">
      <Smartphone size={22} aria-hidden />
      <p>Keep this quiet place close. Add The Note to your phone.</p>
      <Button variant="paper" onClick={openInstallPrompt}>
        Add to phone
      </Button>
    </div>
  );
}
