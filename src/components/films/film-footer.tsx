import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getSocialLinks } from "@/lib/films/public.functions";
import { studioArtwork } from "@/lib/studio";
import { useAppModals } from "@/components/app-modals";
export function FilmFooter() {
  const { data } = useQuery({ queryKey: ["social-links"], queryFn: () => getSocialLinks() });
  const { openFeedback } = useAppModals();
  return (
    <footer className="premium-footer">
      <div className="footer-main">
        <div>
          <img
            src={studioArtwork.logo}
            alt="The Note You Needed Today"
            width={480}
            height={480}
            loading="lazy"
          />
          <p>
            Find words for what you carry quietly.
            <br />
            No likes. No followers. Just private words.
          </p>
        </div>
        <nav aria-label="Explore">
          <Link to="/feelings">Feelings</Link>
          <Link to="/today">Today’s Note</Link>
          <Link to="/films">Letters in Motion</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/create">Create a Note</Link>
        </nav>
        <nav aria-label="Care and contact">
          <Link to="/about">About</Link>
          <Link to="/support">Privacy &amp; Support</Link>
          <Link to="/safety-support">Safety &amp; Support</Link>
          <Link to="/shelf">My Shelf</Link>
          <Link to="/gift">Gifting</Link>
          <button type="button" onClick={openFeedback}>
            Share feedback
          </button>
          <a href="mailto:hello@thenoteyouneeded.today">hello@thenoteyouneeded.today</a>
        </nav>
      </div>
      {!!data?.length && (
        <div className="footer-social">
          {data.map((row) => (
            <a key={row.platform} href={row.url} target="_blank" rel="noopener noreferrer">
              {row.platform}
            </a>
          ))}
        </div>
      )}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} The Note You Needed Today</p>
        <p>Made with care. Signed, MAD ♡</p>
      </div>
    </footer>
  );
}
