import { createFileRoute, Link } from "@tanstack/react-router";
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, Smartphone } from "lucide-react";
import { AppLayout } from "@/components/app-layout";
import { useAppModals } from "@/components/app-modals";
import { DailyLetterSignup } from "@/components/daily-letter-signup";
import { HomepageFilm } from "@/components/films/film-feature";
import { NoteNotFound, RouteErrorBoundary } from "@/components/route-error";
import { StudioFormats } from "@/components/studio-formats";
import { ShareNote } from "@/components/share-note";
import { Button } from "@/components/ui/button";
import { featureOptions } from "@/lib/films/public.functions";
import { categories, featuredNote, volumeOneSelarUrl } from "@/lib/note-data";
import { VOLUME1_CONTENTS } from "@/data/volume1";
import { studioArtwork, studioShareImage } from "@/lib/studio";
import { getKeptNotes, keepNote, registerMeaningfulGuestAction } from "@/lib/note-storage";
import { isStandalone } from "@/lib/pwa-install";
import { trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(featureOptions()),
  notFoundComponent: NoteNotFound,
  errorComponent: RouteErrorBoundary,
  head: () => ({
    links: [{ rel: "canonical", href: "https://thenoteyouneeded.today/" }],
    meta: [
      { title: "The Note You Needed Today — Some feelings deserve more than a message" },
      {
        name: "description",
        content:
          "Find words for what you carry quietly. Discover private notes, letters in motion and a personal writing studio.",
      },
      { property: "og:title", content: "The Note You Needed Today" },
      {
        property: "og:description",
        content:
          "Some feelings deserve more than a message. Find a note for yourself, or discover words for someone who matters.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://thenoteyouneeded.today/" },
      { property: "og:image", content: studioShareImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: studioShareImage },
    ],
  }),
  component: HomePage,
});
function HomePage() {
  return (
    <AppLayout className="premium-page">
      <section className="premium-hero">
        <div className="premium-hero-copy">
          <p className="editorial-eyebrow">A quiet place for words</p>
          <h1>
            Some feelings deserve <em>more than a message.</em>
          </h1>
          <p>
            Find words for what you carry quietly. Or give someone who matters a personal note, a
            letter, a film they can keep.
          </p>
          <div className="hero-actions">
            <Button asChild variant="paper">
              <Link to="/feelings">Find the note you need</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/create">Create a personal note</Link>
            </Button>
          </div>
          <p className="hero-footnote">A note for yourself. A little meaning for someone else.</p>
        </div>
        <img
          src={studioArtwork.envelope}
          alt="A handmade parchment envelope sealed with burgundy MAD wax, resting on stitched midnight navy fabric"
          width={768}
          height={960}
          fetchPriority="high"
        />
      </section>
      <Suspense fallback={<p className="text-muted-foreground">Opening Letters in Motion…</p>}>
        <HomepageFilm />
      </Suspense>
      <StudioFormats />
      <section className="studio-section">
        <div className="section-heading">
          <div>
            <p className="editorial-eyebrow">What are you carrying today?</p>
            <h2>There are words for this, too.</h2>
          </div>
          <Link className="editorial-link" to="/feelings">
            See all feelings <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        <div className="feeling-rooms">
          {categories.slice(0, 6).map((c, i) => (
            <Link
              key={c.slug}
              to="/note/$categorySlug"
              params={{ categorySlug: c.slug }}
              className="feeling-room"
            >
              <span className="room-number">0{i + 1}</span>
              <div>
                <h3>{c.title}</h3>
                <p>{c.subtitle}</p>
              </div>
              <ArrowRight size={18} aria-hidden />
            </Link>
          ))}
        </div>
        <p className="studio-availability">
          Reading is free. No account needed. Keep a note, send it quietly, or write from it
          privately.
        </p>
      </section>
      <TodayPreview />
      <section className="volume-editorial">
        <img
          src={studioArtwork.collection}
          alt="A collection of handcrafted letters tied together with twine, with a burgundy maker seal"
          width={1024}
          height={1024}
          loading="lazy"
        />
        <div>
          <p className="editorial-eyebrow">The collection · Volume 1</p>
          <h2>
            For the words you want
            <br />
            to keep a little longer.
          </h2>
          <p>15 notes across 5 chapters. Written for the weight you carry quietly.</p>
          <ul className="volume-chapters">
            {VOLUME1_CONTENTS.map((chapter) => (
              <li key={chapter}>{chapter}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="note">
              <a
                href={volumeOneSelarUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("volume1_purchase_clicked", { source: "homepage" })}
              >
                Get Volume 1 — R149 →
              </a>
            </Button>
            <Button asChild variant="paper">
              <Link to="/volume-1/preview">Read a free note</Link>
            </Button>
          </div>
          <Link className="editorial-link" to="/volume-1">
            Explore the collection <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
      <DailyLetterSignup />
      <section className="giving-section">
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
      </section>
      <section className="studio-enquiry">
        <p className="editorial-eyebrow">A quiet conversation</p>
        <h2>Something thoughtful in mind?</h2>
        <p>
          For general studio questions and thoughtful gifting enquiries, write to us. Please keep
          private stories and recipient details out of your enquiry for now.
        </p>
        <a className="editorial-link" href="mailto:hello@thenoteyouneeded.today">
          hello@thenoteyouneeded.today <ArrowRight size={16} aria-hidden />
        </a>
      </section>
      <AddToPhone />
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
    <section className="today-editorial">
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
    </section>
  );
}
function AddToPhone() {
  const { openInstallPrompt } = useAppModals();
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    setStandalone(isStandalone());
  }, []);
  return standalone ? null : (
    <section className="phone-invitation">
      <Smartphone size={22} aria-hidden />
      <p>Keep this quiet place close. Add The Note to your phone.</p>
      <Button variant="paper" onClick={openInstallPrompt}>
        Add to phone
      </Button>
    </section>
  );
}
