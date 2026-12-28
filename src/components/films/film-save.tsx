import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toggleSavedFilm } from "@/lib/films/admin.functions";
import { Button } from "@/components/ui/button";
export function FilmSave({ id, action = false }: { id: string; action?: boolean }) {
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const client = useQueryClient();
  const fn = useServerFn(toggleSavedFilm);
  const mutation = useMutation({
    mutationFn: fn,
    onSuccess: () => client.invalidateQueries({ queryKey: ["saved-films"] }),
  });
  async function save() {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setNeedsSignIn(true);
      return;
    }
    mutation.mutate({ data: { film_id: id, save: true } });
  }
  const label = mutation.isSuccess
    ? "Kept on My Shelf"
    : mutation.isPending
      ? "Keeping…"
      : "Keep on My Shelf";
  return (
    <div className={action ? "letter-action-slot" : undefined}>
      {action ? (
        <button
          type="button"
          className="letter-action"
          disabled={mutation.isPending}
          aria-pressed={mutation.isSuccess}
          onClick={save}
        >
          <Heart aria-hidden fill={mutation.isSuccess ? "currentColor" : "none"} /> {label}
        </button>
      ) : (
        <Button variant="paper" disabled={mutation.isPending} onClick={save}>
          {label}
        </Button>
      )}
      {needsSignIn && (
        <p className="letter-action-note mt-2 text-sm" role="status">
          Sign in to keep letters on your private shelf.{" "}
          <Link className="film-text-link" to="/auth">
            Sign in
          </Link>
        </p>
      )}
      {mutation.error && (
        <p className="letter-action-note" role="alert">
          {mutation.error.message}
        </p>
      )}
    </div>
  );
}
