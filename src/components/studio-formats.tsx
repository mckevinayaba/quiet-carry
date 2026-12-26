import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { studioArtwork, studioFormats } from "@/lib/studio";

const cardArt = {
  "personal-note": {
    kind: "is-note",
    src: studioArtwork.stationery,
    alt: "Hand-stitched stationery",
  },
  "words-in-motion": {
    kind: "is-film",
    src: studioArtwork.collection,
    alt: "Handcrafted letters from the studio",
  },
  "signature-film": {
    kind: "is-signature",
    src: studioArtwork.envelope,
    alt: "A sealed parchment envelope with a burgundy wax seal",
  },
} as const;

export function StudioFormats({
  introduction = false,
  filmPoster,
}: {
  introduction?: boolean;
  /** Current cover of the public feature film, when one is published. */
  filmPoster?: { src: string; alt: string } | undefined;
}) {
  return (
    <section
      className={introduction ? "studio-section" : "studio-section pm-section"}
      aria-labelledby="studio-formats-heading"
    >
      {introduction ? (
        <div className="section-heading">
          <div>
            <p className="editorial-eyebrow">The personal studio</p>
            <h2 id="studio-formats-heading">Words for someone who matters.</h2>
          </div>
          <p>Human-written. Carefully made. Something they can keep.</p>
        </div>
      ) : (
        <div className="section-heading">
          <div>
            <h2 id="studio-formats-heading">
              Made for one person. <br />
              Not everyone.
            </h2>
            <p>
              Tell us who they are and what you want them to feel. We will help you say it
              beautifully.
            </p>
          </div>
          <Link className="pm-btn pm-btn-text" to="/create">
            Explore the studio <ArrowRight aria-hidden />
          </Link>
        </div>
      )}
      <div className="pm-studio-grid">
        {studioFormats.map((format) => {
          const art =
            format.id === "words-in-motion" && filmPoster
              ? { ...cardArt[format.id], ...filmPoster }
              : cardArt[format.id];
          return (
            <article key={format.id} className="pm-service" id={format.id}>
              <div className={`pm-service-image ${art.kind}`}>
                <img src={art.src} alt={art.alt} loading="lazy" width={640} height={640} />
                {format.id === "personal-note" && (
                  <p className="pm-paper-words" aria-hidden>
                    You matter more
                    <br />
                    than you know.
                  </p>
                )}
              </div>
              <div className="pm-service-body">
                <h3>{format.name}</h3>
                {introduction ? (
                  <>
                    <p className="pm-service-line">{format.line}</p>
                    <p>{format.description}</p>
                    <ul>
                      {format.includes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p>{format.summary}</p>
                )}
                <div className="pm-service-meta">
                  <span className="pm-price">{format.price}</span>
                  {introduction ? (
                    <a
                      className="pm-btn pm-btn-outline pm-btn-small"
                      href={`mailto:hello@thenoteyouneeded.today?subject=${encodeURIComponent("General enquiry: " + format.name)}`}
                    >
                      Enquire about this format <ArrowUpRight aria-hidden />
                    </a>
                  ) : (
                    <Link
                      className={
                        format.id === "signature-film"
                          ? "pm-btn pm-btn-primary pm-btn-small"
                          : "pm-btn pm-btn-outline pm-btn-small"
                      }
                      to="/create"
                      hash={format.id}
                    >
                      {format.cta} <ArrowUpRight aria-hidden />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="studio-availability">
        Availability confirmed after your request. A quote and delivery date are confirmed
        individually. No checkout or payment collection is open.
      </p>
    </section>
  );
}
