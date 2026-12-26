import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/app-layout";
import { StudioFormats } from "@/components/studio-formats";
import { studioArtwork, studioShareImage } from "@/lib/studio";
import { Button } from "@/components/ui/button";
import { useSuspenseQuery } from "@tanstack/react-query";
import { NoteNotFound, RouteErrorBoundary } from "@/components/route-error";
import { featureOptions } from "@/lib/films/public.functions";

export const Route = createFileRoute("/create")({
  loader: ({ context }) => context.queryClient.ensureQueryData(featureOptions()),
  notFoundComponent: NoteNotFound,
  errorComponent: RouteErrorBoundary,
  head: () => ({
    links: [{ rel: "canonical", href: "https://thenoteyouneeded.today/create" }],
    meta: [
      { title: "Create a personal note | The Note You Needed Today" },
      {
        name: "description",
        content:
          "Discover human-written personal notes and signature films. R129, R199 and R349. General studio enquiries are welcome; private requests are not yet open.",
      },
      { property: "og:title", content: "Create a personal note | The Note You Needed Today" },
      {
        property: "og:description",
        content:
          "Words for someone who matters. Human-written notes and personal films, carefully made.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://thenoteyouneeded.today/create" },
      { property: "og:image", content: studioShareImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: studioShareImage },
    ],
  }),
  component: CreatePage,
});
function CreatePage() {
  const { data: film } = useSuspenseQuery(featureOptions());
  return (
    <AppLayout className="premium-page">
      <section className="studio-intro">
        <div>
          <p className="editorial-eyebrow">Create a personal note</p>
          <h1>
            For the words you want
            <br />
            to give someone.
          </h1>
          <p>A birthday. A thank-you. A love that needs words. A goodbye you want to say gently.</p>
          <p>
            This is a human-curated studio, not instant generation. We write and make each note or
            film with care.
          </p>
          <Button asChild variant="note">
            <a href="mailto:hello@thenoteyouneeded.today?subject=General%20studio%20enquiry">
              Ask about the studio
            </a>
          </Button>
        </div>
        <img
          src={studioArtwork.stationery}
          alt="Signature parchment stationery with stitched details and the MAD maker seal"
          width={1024}
          height={1024}
          fetchPriority="high"
        />
      </section>
      <StudioFormats
        introduction
        filmPoster={film ? { src: film.poster_url, alt: `${film.title} film cover` } : undefined}
      />
      <section className="studio-process">
        <p className="editorial-eyebrow">Made with care, not in a hurry</p>
        <h2>A little conversation before we create.</h2>
        <div className="process-columns">
          <p>
            <strong>01 · Agree the scope</strong>We confirm availability, a quote and an individual
            delivery date before any work begins.
          </p>
          <p>
            <strong>02 · Find the words</strong>Original writing or your supplied words, depending
            on your format. The exact Signature Film message needs your approval.
          </p>
          <p>
            <strong>03 · Make something to keep</strong>Production is human-curated. Each format
            includes one revision; additional work needs agreement.
          </p>
        </div>
      </section>
      <section className="studio-notice" aria-labelledby="requests-heading">
        <h2 id="requests-heading">Private requests are not open yet.</h2>
        <p>
          For now, you can ask general questions about the formats. Please do not email private
          stories, sensitive details or recipient information. We are finalising the privacy, terms
          and retention arrangements before accepting briefs.
        </p>
        <p>No payment is collected here.</p>
        <a className="editorial-link" href="mailto:hello@thenoteyouneeded.today">
          hello@thenoteyouneeded.today
        </a>
      </section>
      <section className="studio-sample">
        <div>
          <p className="editorial-eyebrow">A public letter, not a customer commission</p>
          <h2>See our words in motion.</h2>
          <p>
            Somewhere, This Christmas is a public letter from our permanent film library. Private
            commissioned work will never be shown here without permission.
          </p>
          <Button asChild variant="paper">
            <Link to="/films/$slug" params={{ slug: "somewhere-this-christmas" }}>
              Open the public letter
            </Link>
          </Button>
        </div>
      </section>
    </AppLayout>
  );
}
