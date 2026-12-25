import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { savedFilms, toggleSavedFilm } from "@/lib/films/admin.functions";
import { Button } from "@/components/ui/button";
export function SavedFilms() {
  const fn = useServerFn(savedFilms),
    remove = useServerFn(toggleSavedFilm),
    client = useQueryClient();
  const query = useQuery({ queryKey: ["saved-films"], queryFn: () => fn(), retry: false });
  const mutation = useMutation({
    mutationFn: remove,
    onSuccess: () => client.invalidateQueries({ queryKey: ["saved-films"] }),
  });
  return (
    <section className="space-y-5 border-t border-border pt-8">
      <h2 className="font-display text-3xl">Letters in Motion I kept</h2>
      {query.isPending ? (
        <p>Opening your film shelf…</p>
      ) : query.error ? (
        <p>
          Sign in to keep films privately across visits.{" "}
          <Link className="film-text-link" to="/auth">
            Sign in
          </Link>
        </p>
      ) : query.data?.length ? (
        query.data.map((f) => (
          <article key={f.id} className="film-library-item">
            <Link className="font-display text-2xl" to="/films/$slug" params={{ slug: f.slug }}>
              {f.title}
            </Link>
            <Button
              variant="paper"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ data: { film_id: f.id, save: false } })}
            >
              Remove from film shelf
            </Button>
          </article>
        ))
      ) : (
        <p>
          No films kept yet.{" "}
          <Link className="film-text-link" to="/films">
            Open Letters in Motion
          </Link>
        </p>
      )}
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
    </section>
  );
}
