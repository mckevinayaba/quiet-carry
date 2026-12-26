import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { studioFormats } from "@/lib/studio";
import { ArtworkPreview } from "@/components/artwork-preview";

export function StudioFormats({
  introduction = false,
  sampleFilm,
}: {
  introduction?: boolean;
  /** A verified public sample, independent of seasonal homepage featuring. */
  sampleFilm?: { title: string; slug: string; poster_url: string } | null | undefined;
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
          return (
            <article key={format.id} className="pm-service" id={format.id}>
              <div className="pm-service-image">
                {sampleFilm ? (
                  <ArtworkPreview
                    src={sampleFilm.poster_url}
                    alt={`${sampleFilm.title} — complete branded public letter cover, with stitched fabric, parchment, flowers, MAD signature and website`}
                    title={`${format.name} public sample`}
                  />
                ) : (
                  <p className="artwork-unavailable">No public sample is currently available.</p>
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
                {sampleFilm && (
                  <div className="studio-sample-links">
                    <p>
                      Public studio sample · {sampleFilm.title}
                      <br />
                      Not a private customer commission.
                    </p>
                    <Link
                      className="editorial-link"
                      to="/films/$slug"
                      params={{ slug: sampleFilm.slug }}
                    >
                      {format.id === "personal-note"
                        ? "Read the complete sample letter"
                        : "Watch the public sample film"}
                      <ArrowUpRight size={16} aria-hidden />
                    </Link>
                  </div>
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
