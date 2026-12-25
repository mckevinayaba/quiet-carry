import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getSocialLinks } from "@/lib/films/public.functions";
export function FilmFooter() {
  const { data } = useQuery({ queryKey: ["social-links"], queryFn: () => getSocialLinks() });
  return (
    <footer className="mx-auto max-w-6xl px-4 py-10 border-t border-border space-y-4">
      <Link className="film-text-link" to="/films">
        Letters in Motion
      </Link>
      {!!data?.length && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl">Stay Connected</h2>
          <p className="text-sm text-muted-foreground">
            Sometimes the next note finds you somewhere else.
          </p>
          <div className="flex flex-wrap gap-5">
            {data.map((row) => (
              <a
                key={row.platform}
                href={row.url}
                target="_blank"
                rel="noopener noreferrer"
                className="film-text-link"
              >
                {row.platform}
              </a>
            ))}
          </div>
        </section>
      )}
    </footer>
  );
}
