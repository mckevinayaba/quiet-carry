import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getSocialLinks } from "@/lib/films/public.functions";
import { sampleLetterSlug, studioArtwork } from "@/lib/studio";
import { useAppModals } from "@/components/app-modals";
import { isOfficialPlatform, OfficialSocialLinks } from "@/components/social-links";
export function FilmFooter() {
  const { data } = useQuery({ queryKey: ["social-links"], queryFn: () => getSocialLinks() });
  const { openFeedback } = useAppModals();
  return (
    <footer className="premium-footer on-dark">
      <div className="footer-main">
        <div>
          <Link to="/" className="premium-brand" aria-label="The Note You Needed Today home">
            <img src={studioArtwork.logo} alt="" width={480} height={480} loading="lazy" />
            <span>
              The Note You
              <br />
              Needed Today
            </span>
          </Link>
          <p>
            Find words for what you carry quietly.
            <br />
            Private by design. Personal by intention.
          </p>
          <div className="footer-contact">
            <a href="mailto:hello@thenoteyouneeded.today">hello@thenoteyouneeded.today</a>
            <OfficialSocialLinks links={data} className="footer-social-links" />
          </div>
        </div>
        <nav aria-label="Discover">
          <strong>Discover</strong>
          <Link to="/feelings">Feelings</Link>
          <Link to="/films">Letters in Motion</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/films/$slug" params={{ slug: sampleLetterSlug }}>
            Open a sample letter
          </Link>
        </nav>
        <nav aria-label="Our studio">
          <strong>Our studio</strong>
          <Link to="/create">Create a Note</Link>
          <Link to="/organisations">For organisations</Link>
          <Link to="/account">Account</Link>
          <Link to="/safety-support">Safety &amp; support</Link>
        </nav>
      </div>
      <nav className="footer-more" aria-label="More">
        <Link to="/today">Today’s Note</Link>
        <Link to="/about">About</Link>
        <Link to="/shelf">My Shelf</Link>
        <Link to="/gift">Gifting</Link>
        <Link to="/support">Privacy &amp; Support</Link>
        <button type="button" onClick={openFeedback}>
          Share feedback
        </button>
        {data?.filter((row) => !isOfficialPlatform(row.platform)).map((row) => (
          <a key={row.platform} href={row.url} target="_blank" rel="noopener noreferrer">
            {row.platform}
          </a>
        ))}
      </nav>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} The Note You Needed Today</p>
        <p>Made with care. Signed, MAD ♡</p>
      </div>
    </footer>
  );
}
