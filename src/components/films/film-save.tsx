import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toggleSavedFilm } from "@/lib/films/admin.functions";
import { Button } from "@/components/ui/button";
export function FilmSave({ id }: { id: string }) {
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
  return (
    <div>
      <Button variant="paper" disabled={mutation.isPending} onClick={save}>
        {mutation.isSuccess
          ? "Saved to My Shelf"
          : mutation.isPending
            ? "Saving…"
            : "Save to My Shelf"}
      </Button>
      {needsSignIn && (
        <p className="mt-2 text-sm">
          Sign in to keep films on your private shelf.{" "}
          <Link className="film-text-link" to="/auth">
            Sign in
          </Link>
        </p>
      )}
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
    </div>
  );
}
