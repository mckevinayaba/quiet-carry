import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in | The Note You Needed Today" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const router = useRouter(),
    queryClient = useQueryClient();
  const [email, setEmail] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function magic(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      if (error) throw error;
      setMessage("Check your email for a secure sign-in link.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to send sign-in link.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else {
      await queryClient.invalidateQueries();
      await router.invalidate();
      setMessage("Signed in. You can now open your shelf or film management.");
    }
  }
  return (
    <AppLayout className="pb-12">
      <section className="film-letter mx-auto max-w-lg space-y-6 mt-8">
        <p className="eyebrow-copy">A private space</p>
        <h1 className="font-display text-4xl">Sign in quietly.</h1>
        <p>
          Watching and reading letters never requires an account. Sign in to save films; film
          management is reserved for the authorised administrator.
        </p>
        <Button variant="paper" disabled={busy} onClick={() => social("google")}>
          Continue with Google
        </Button>
        <Button variant="paper" disabled={busy} onClick={() => social("lovable")}>
          Continue with Lovable
        </Button>
        <form onSubmit={magic} className="space-y-4">
          <label className="block">
            Email address
            <input
              className="film-input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <Button variant="note" disabled={busy}>
            {busy ? "Sending sign-in link…" : "Email me a sign-in link"}
          </Button>
        </form>
        <p role="status">{message}</p>
        <div className="flex flex-wrap gap-5">
          <Link className="film-text-link" to="/shelf">
            My Private Shelf
          </Link>
          <Link className="film-text-link" to="/admin/films">
            Manage Films
          </Link>
        </div>
      </section>
    </AppLayout>
  );
}
