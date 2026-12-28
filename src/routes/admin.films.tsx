import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AdminAccess } from "@/components/films/admin-access";
import { FilmAdminEditor } from "@/components/films/film-admin-editor";
import { listAdminFilms, saveSocialLinks } from "@/lib/films/admin.functions";
import { getSocialLinks } from "@/lib/films/public.functions";
import type { Film } from "@/lib/films/types";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/admin/films")({
  head: () => ({
    meta: [
      { title: "Manage Films | The Note You Needed Today" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminFilms,
});
function AdminFilms() {
  return (
    <AdminAccess>
      <FilmDashboard />
    </AdminAccess>
  );
}
function FilmDashboard() {
  const [offset, setOffset] = useState(0),
    [editing, setEditing] = useState<Film | undefined>(),
    [open, setOpen] = useState(false);
  const fn = useServerFn(listAdminFilms);
  const query = useQuery({
    queryKey: ["admin-films", offset],
    queryFn: () => fn({ data: { offset } }),
    retry: false,
  });
  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <p className="eyebrow-copy">Letters in Motion · Editorial desk</p>
        <h1 className="font-display text-5xl">Manage Films</h1>
        <Button
          variant="note"
          onClick={() => {
            setEditing(undefined);
            setOpen(true);
          }}
        >
          Create a letter
        </Button>
      </header>
      {open ? (
        <FilmAdminEditor key={editing?.id ?? "new"} film={editing} onClose={() => setOpen(false)} />
      ) : (
        <section className="space-y-5">
          {query.isPending ? (
            <p>Loading films…</p>
          ) : query.error ? (
            <div role="alert">
              <p>{query.error.message}</p>
              <Button onClick={() => query.refetch()}>Retry films</Button>
            </div>
          ) : (
            query.data?.map((f) => (
              <article key={f.id} className="film-library-item">
                <div className="space-y-2">
                  <h2 className="font-display text-3xl">{f.title}</h2>
                  <p>
                    {f.status === "published" && Date.parse(f.publish_at) > Date.now()
                      ? "scheduled"
                      : f.status}{" "}
                    · {f.publication_date} · /films/{f.slug}
                  </p>
                </div>
                <Button
                  variant="paper"
                  onClick={() => {
                    setEditing(f);
                    setOpen(true);
                  }}
                >
                  Edit {f.title}
                </Button>
              </article>
            ))
          )}
          <div className="flex gap-3">
            <Button
              variant="paper"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - 24))}
            >
              Previous
            </Button>
            <Button
              variant="paper"
              disabled={(query.data?.length ?? 0) < 24}
              onClick={() => setOffset(offset + 24)}
            >
              Next
            </Button>
          </div>
        </section>
      )}
      <SocialEditor />
      <section className="space-y-3">
        <h2 className="font-display text-3xl">Performance</h2>
        <p>
          Film measurement is disabled to preserve the site’s no-tracking promise. No viewing or
          sharing statistics are collected by this feature.
        </p>
      </section>
    </div>
  );
}
function SocialEditor() {
  const query = useQuery({ queryKey: ["social-links"], queryFn: () => getSocialLinks() });
  const [values, setValues] = useState<Record<string, string>>({});
  const client = useQueryClient(),
    fn = useServerFn(saveSocialLinks);
  const platforms = [
    "Facebook",
    "Instagram",
    "TikTok",
    "YouTube",
    "Threads",
    "Pinterest",
    "WhatsApp Channel",
    "X",
  ] as const;
  const mutation = useMutation({
    mutationFn: fn,
    onSuccess: () => client.invalidateQueries({ queryKey: ["social-links"] }),
  });
  return (
    <section className="space-y-5 border-t border-border pt-8">
      <h2 className="font-display text-3xl">Stay Connected</h2>
      <p>Enter genuine official links. Empty platforms stay hidden.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {platforms.map((platform) => (
          <label key={platform}>
            {platform}
            <input
              type="url"
              placeholder="https://"
              className="film-input"
              value={
                values[platform] ?? query.data?.find((r) => r.platform === platform)?.url ?? ""
              }
              onChange={(e) => setValues((v) => ({ ...v, [platform]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      <Button
        variant="paper"
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate({
            data: platforms.map((platform) => ({
              platform,
              url: values[platform] ?? query.data?.find((r) => r.platform === platform)?.url ?? "",
            })),
          })
        }
      >
        Save official links
      </Button>
      {mutation.isSuccess && <p role="status">Official links saved.</p>}
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
    </section>
  );
}
