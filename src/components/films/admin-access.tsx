import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import { adminStatus } from "@/lib/films/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/app-layout";
import type { ReactNode } from "react";
export function AdminAccess({ children }: { children: ReactNode }) {
  const fn = useServerFn(adminStatus);
  const query = useQuery({ queryKey: ["administrator"], queryFn: () => fn(), retry: false });
  const client = useQueryClient(),
    navigate = useNavigate();
  async function signout() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <AppLayout className="space-y-8 pb-16">
      <div className="flex flex-wrap gap-5 border-b border-border pb-4">
        <Link className="film-text-link" to="/admin/films">
          Manage Films
        </Link>
        <Link className="film-text-link" to="/admin/emails">
          Email dashboard
        </Link>
        <Button variant="paper" onClick={signout}>
          Sign out
        </Button>
      </div>
      {query.isPending ? (
        <p>Checking administrator access…</p>
      ) : query.error ? (
        <section className="film-letter space-y-5">
          <h1 className="font-display text-4xl">Administrator sign-in required</h1>
          <p>Only the verified authorised account can manage films and view email records.</p>
          <Link className="film-text-link" to="/auth">
            Sign in
          </Link>
          <Button variant="paper" onClick={() => query.refetch()}>
            Check access again
          </Button>
        </section>
      ) : (
        children
      )}
    </AppLayout>
  );
}
