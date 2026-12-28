import { useState, useRef } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  saveFilm,
  startFilmUpload,
  finishFilmUpload,
  setFilmFeature,
  previewMedia,
} from "@/lib/films/admin.functions";
import { FILM_THEMES, type Film } from "@/lib/films/types";
import { categories } from "@/lib/note-data";
import { FilmPlayer } from "./film-player";
import { Button } from "@/components/ui/button";
const initial = {
  slug: "",
  title: "",
  dedication: "",
  letter: "",
  receipt_from: "",
  receipt_to: "",
  receipt_date: "",
  receipt_total: "",
  signature: "MAD ♡",
  themes: [] as string[],
  related_notes: [] as string[],
  publication_date: new Date().toISOString().slice(0, 10),
  publish_at: new Date().toISOString(),
  status: "draft" as "draft" | "published" | "archived",
  video_id: null as string | null,
  poster_id: null as string | null,
  seo_title: "",
  seo_description: "",
  share_caption: "",
  downloads_enabled: false,
};
export function FilmAdminEditor({ film, onClose }: { film?: Film; onClose: () => void }) {
  const [form, setForm] = useState(() =>
    film
      ? (Object.fromEntries(
          Object.keys(initial).map((k) => [k, film[k as keyof Film]]),
        ) as typeof initial)
      : initial,
  );
  const [message, setMessage] = useState(""),
    [uploading, setUploading] = useState(false),
    [progress, setProgress] = useState(0),
    [localVideo, setLocalVideo] = useState(""),
    [localPoster, setLocalPoster] = useState(""),
    [meta, setMeta] = useState({
      duration: film?.duration ?? 0,
      width: film?.width ?? 1080,
      height: film?.height ?? 1080,
    }),
    [frame, setFrame] = useState(6.5),
    [featureStart, setFeatureStart] = useState(""),
    [featureEnd, setFeatureEnd] = useState("");
  const fileVideo = useRef<HTMLVideoElement>(null),
    client = useQueryClient();
  const save = useServerFn(saveFilm),
    start = useServerFn(startFilmUpload),
    finish = useServerFn(finishFilmUpload),
    feature = useServerFn(setFilmFeature),
    preview = useServerFn(previewMedia);
  const videoPreview = useQuery({
    queryKey: ["admin-media", form.video_id],
    queryFn: () => preview({ data: { id: form.video_id! } }),
    enabled: !!form.video_id,
    retry: false,
  });
  const posterPreview = useQuery({
    queryKey: ["admin-media", form.poster_id],
    queryFn: () => preview({ data: { id: form.poster_id! } }),
    enabled: !!form.poster_id,
    retry: false,
  });
  function field<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }
  const upload = useMutation({
    mutationFn: async ({ file, kind }: { file: File; kind: "video" | "poster" }) => {
      setUploading(true);
      setProgress(0);
      setMessage("");
      try {
        const prep = await start({
          data: {
            kind,
            mime: file.type as "video/mp4" | "image/jpeg" | "image/png" | "image/webp",
            size: file.size,
          },
        });
        const { error } = await supabase.storage
          .from("film-media")
          .uploadToSignedUrl(prep.path, prep.token, file, { contentType: file.type });
        if (error) throw error;
        setProgress(90);
        const m = await finish({ data: { id: prep.id } });
        field(kind === "video" ? "video_id" : "poster_id", prep.id);
        if (kind === "video") {
          setMeta(m);
          if (localVideo) URL.revokeObjectURL(localVideo);
          setLocalVideo(URL.createObjectURL(file));
        } else {
          if (localPoster) URL.revokeObjectURL(localPoster);
          setLocalPoster(URL.createObjectURL(file));
        }
        setProgress(100);
        setMessage("Upload verified.");
        return m;
      } finally {
        setUploading(false);
      }
    },
    onError: (e) => setMessage(e.message),
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin-media"] }),
  });
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      setMessage("Film saved.");
      await client.invalidateQueries();
      onClose();
    },
    onError: (e) => setMessage(e.message),
  });
  const featureMutation = useMutation({
    mutationFn: feature,
    onSuccess: () => {
      setMessage("Homepage feature updated.");
      void client.invalidateQueries({ queryKey: ["film-feature"] });
    },
    onError: (e) => setMessage(e.message),
  });
  async function poster() {
    const v = fileVideo.current;
    if (!v) {
      setMessage("Upload or preview a video first.");
      return;
    }
    try {
      const target = Math.max(0, Math.min(frame, v.duration || meta.duration || 90));
      if (Math.abs(v.currentTime - target) > 0.01)
        await new Promise<void>((resolve, reject) => {
          v.addEventListener("seeked", () => resolve(), { once: true });
          v.addEventListener("error", () => reject(new Error("Frame unavailable")), { once: true });
          v.currentTime = target;
        });
      const canvas = document.createElement("canvas");
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      canvas.getContext("2d")?.drawImage(v, 0, 0);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
      if (!blob) throw new Error("Cannot extract this frame");
      upload.mutate({
        file: new File([blob], "poster.jpg", { type: "image/jpeg" }),
        kind: "poster",
      });
    } catch {
      setMessage("Could not extract the frame. Upload a cover image instead.");
    }
  }
  function submit(status: "draft" | "published" | "archived") {
    mutation.mutate({ data: { ...form, ...(film ? { id: film.id } : {}), status } });
  }
  return (
    <section className="space-y-6">
      <div className="flex justify-between gap-4">
        <h2 className="font-display text-4xl">{film ? "Edit letter" : "A new letter in motion"}</h2>
        <Button variant="paper" onClick={onClose}>
          Close editor
        </Button>
      </div>
      <p>
        MP4 / H.264 · maximum 150 MB. The usual publication limit is 90 seconds; the approved
        founder letter may be up to 7:12. Drafts remain private.
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        <label>
          Upload video
          <input
            className="film-input"
            type="file"
            accept="video/mp4"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload.mutate({ file: f, kind: "video" });
            }}
          />
        </label>
        <label>
          Upload cover image
          <input
            className="film-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload.mutate({ file: f, kind: "poster" });
            }}
          />
        </label>
      </div>
      {uploading && (
        <p role="status">
          {progress === 0 ? "Uploading media…" : "Verifying stored media…"}
          <progress aria-label="Media upload and verification" />
        </p>
      )}
      {(localVideo || videoPreview.data) && (
        <div className="space-y-4">
          <video
            ref={fileVideo}
            crossOrigin="anonymous"
            src={localVideo || videoPreview.data}
            controls
            preload="metadata"
            playsInline
            className="max-h-96 w-full object-contain"
          />
          <p>
            Verified duration: {meta.duration.toFixed(2)} seconds · {meta.width} × {meta.height}
          </p>
          <label>
            Poster frame (seconds)
            <input
              className="film-input"
              type="number"
              step="0.1"
              min="0"
              max={meta.duration || 90}
              value={frame}
              onChange={(e) => setFrame(Number(e.target.value))}
            />
          </label>
          <Button variant="paper" disabled={uploading} onClick={poster}>
            Generate poster from frame
          </Button>
        </div>
      )}
      {(localPoster || posterPreview.data) && (
        <img
          className="max-h-80 w-full object-contain"
          src={localPoster || posterPreview.data}
          alt="Selected film cover"
        />
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {(
          [
            "title",
            "slug",
            "dedication",
            "publication_date",
            "receipt_from",
            "receipt_to",
            "receipt_date",
            "receipt_total",
            "signature",
            "seo_title",
            "seo_description",
          ] as const
        ).map((key) => (
          <label key={key} className="space-y-2">
            <span>
              {(
                {
                  slug: "Permanent URL slug",
                  publication_date: "Original publication date",
                  seo_title: "SEO title",
                  seo_description: "SEO description",
                  receipt_from: "Receipt FROM",
                  receipt_to: "Receipt TO",
                  receipt_date: "Receipt DATE",
                  receipt_total: "Receipt TOTAL",
                } as Record<string, string>
              )[key] ?? key[0]!.toUpperCase() + key.slice(1)}
            </span>
            <input
              className="film-input"
              type={key === "publication_date" ? "date" : "text"}
              disabled={key === "slug" && !!film}
              value={form[key]}
              onChange={(e) => field(key, e.target.value)}
            />
          </label>
        ))}
      </div>
      <label className="block">
        Complete written letter
        <textarea
          className="film-input min-h-80"
          value={form.letter}
          onChange={(e) => field("letter", e.target.value)}
        />
      </label>
      <label className="block">
        Share caption
        <textarea
          className="film-input min-h-32"
          value={form.share_caption}
          onChange={(e) => field("share_caption", e.target.value)}
        />
      </label>
      <fieldset className="space-y-3">
        <legend>Emotional themes</legend>
        <div className="flex flex-wrap gap-4">
          {FILM_THEMES.map((t) => (
            <label key={t} className="flex gap-2">
              <input
                type="checkbox"
                checked={form.themes.includes(t)}
                onChange={(e) =>
                  field(
                    "themes",
                    e.target.checked ? [...form.themes, t] : form.themes.filter((v) => v !== t),
                  )
                }
              />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-3">
        <legend>Related existing notes</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {categories.map((c) => (
            <label key={c.slug} className="flex gap-2">
              <input
                type="checkbox"
                checked={form.related_notes.includes(c.slug)}
                onChange={(e) =>
                  field(
                    "related_notes",
                    e.target.checked
                      ? [...form.related_notes, c.slug]
                      : form.related_notes.filter((v) => v !== c.slug),
                  )
                }
              />
              {c.title}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        Publish at (Africa/Johannesburg, UTC+2)
        <input
          className="film-input"
          type="datetime-local"
          value={new Date(Date.parse(form.publish_at) + 7200000).toISOString().slice(0, 16)}
          onChange={(e) => {
            if (e.target.value)
              field("publish_at", new Date(`${e.target.value}:00+02:00`).toISOString());
          }}
        />
      </label>
      <label className="flex gap-3">
        <input
          type="checkbox"
          checked={form.downloads_enabled}
          onChange={(e) => field("downloads_enabled", e.target.checked)}
        />
        Allow video downloads and file sharing
      </label>
      <p className="text-xs text-muted-foreground">
        Disabling downloads cannot prevent recording playback or keeping an already-downloaded copy.
        Unpublishing blocks new access; existing copies cannot be recalled.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="paper"
          disabled={mutation.isPending || uploading}
          onClick={() => submit("draft")}
        >
          Save draft / Unpublish
        </Button>
        <Button
          variant="note"
          disabled={mutation.isPending || uploading}
          onClick={() => submit("published")}
        >
          Publish / Schedule
        </Button>
        {film && (
          <Button variant="paper" disabled={mutation.isPending} onClick={() => submit("archived")}>
            Archive film
          </Button>
        )}
      </div>
      {film && (
        <section className="space-y-4 border-t border-border pt-6">
          <h3 className="font-display text-2xl">Homepage featured period</h3>
          <p>
            Exactly one film is featured. This replaces the previous selection without removing it
            from the library.
          </p>
          <label className="block">
            Feature start (Africa/Johannesburg)
            <input
              type="datetime-local"
              className="film-input"
              value={featureStart}
              onChange={(e) => setFeatureStart(e.target.value)}
            />
          </label>
          <label className="block">
            Feature end (Africa/Johannesburg)
            <input
              type="datetime-local"
              className="film-input"
              value={featureEnd}
              onChange={(e) => setFeatureEnd(e.target.value)}
            />
          </label>
          <Button
            variant="paper"
            disabled={featureMutation.isPending}
            onClick={() =>
              featureMutation.mutate({
                data: {
                  film_id: film.id,
                  starts_at: featureStart
                    ? new Date(`${featureStart}:00+02:00`).toISOString()
                    : null,
                  ends_at: featureEnd ? new Date(`${featureEnd}:00+02:00`).toISOString() : null,
                },
              })
            }
          >
            Feature this film
          </Button>
          <Button
            variant="paper"
            onClick={() =>
              featureMutation.mutate({ data: { film_id: null, starts_at: null, ends_at: null } })
            }
          >
            Clear homepage feature
          </Button>
        </section>
      )}
      {form.video_id && form.poster_id && (
        <section className="space-y-4 border-t border-border pt-6">
          <h3 className="font-display text-3xl">Private preview</h3>
          <FilmPlayer
            film={{
              ...initial,
              ...form,
              id: film?.id ?? "",
              created_at: "",
              updated_at: "",
              ...meta,
              video_url: localVideo || videoPreview.data || "",
              poster_url: localPoster || posterPreview.data || "",
            }}
          />
          <div className="film-letter whitespace-pre-wrap leading-8">
            {form.dedication}
            {"\n\n"}
            {form.letter}
          </div>
        </section>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
