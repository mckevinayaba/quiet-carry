import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { studioFormats } from "@/lib/studio";

export function StudioFormats({ introduction = false }: { introduction?: boolean }) {
  return (
    <section className="studio-section" aria-labelledby="studio-formats-heading">
      <div className="section-heading">
        <div>
          <p className="editorial-eyebrow">The personal studio</p>
          <h2 id="studio-formats-heading">Words for someone who matters.</h2>
        </div>
        <p>Human-written. Carefully made. Something they can keep.</p>
      </div>
      <div className="studio-formats">
        {studioFormats.map((format, index) => (
          <article key={format.id} className="studio-format" id={format.id}>
            <div className="format-number">
              0{index + 1}
              <span>{format.price}</span>
            </div>
            <h3>{format.name}</h3>
            <p className="format-line">{format.line}</p>
            <p>{format.description}</p>
            <ul>
              {format.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {introduction ? (
              <a
                className="editorial-link"
                href={`mailto:hello@thenoteyouneeded.today?subject=${encodeURIComponent("General enquiry: " + format.name)}`}
              >
                Enquire about this format <ArrowRight size={16} aria-hidden />
              </a>
            ) : (
              <Link className="editorial-link" to="/create" hash={format.id}>
                Explore this format <ArrowRight size={16} aria-hidden />
              </Link>
            )}
          </article>
        ))}
      </div>
      <p className="studio-availability">
        Availability confirmed after your request. A quote and delivery date are confirmed
        individually. No checkout or payment collection is open.
      </p>
    </section>
  );
}
