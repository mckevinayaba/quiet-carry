import { useState, type ReactElement } from "react";
import { filmUrl, mediaUrl, type Film } from "@/lib/films/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
export function FilmShare({
  film,
  label = "Send This Quietly",
  trigger,
}: {
  film: Film;
  label?: string;
  /** A custom control that opens the same sharing panel. */
  trigger?: ReactElement;
}) {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const url = filmUrl(film.slug),
    caption =
      film.share_caption ||
      `I came across this letter and thought of you.\n\n${film.title}\n\n${url}`;
  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(success);
    } catch {
      setMessage("Copy is unavailable here. You can select the link below.");
    }
  }
  async function share(file = false) {
    setBusy(true);
    setMessage("");
    try {
      if (!navigator.share) {
        await copy(url, "Link copied. You can send it privately.");
        return;
      }
      if (file && film.downloads_enabled && film.video_url) {
        const r = await fetch(mediaUrl(film.slug, "download"));
        if (!r.ok) throw new Error("Download unavailable");
        const f = new File([await r.blob()], `${film.slug}.mp4`, { type: "video/mp4" });
        if (navigator.canShare?.({ files: [f] })) {
          await navigator.share({ files: [f], title: film.title, text: caption });
          setMessage("Your device accepted the share.");
          return;
        }
      }
      await navigator.share({ title: film.title, text: caption, url });
      setMessage("Your device accepted the share.");
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setMessage("Sharing is unavailable. Please copy the link instead.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger ?? <Button variant="paper">{label}</Button>}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send this quietly</DialogTitle>
          <DialogDescription>
            Sharing is private and optional. Send it in the way that feels right.
          </DialogDescription>
        </DialogHeader>
        <p className="font-display text-xl">
          If this note found you at the right time, perhaps someone else needs it too. Send it quietly.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            className="film-text-link"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(caption)}`}
          >
            WhatsApp
          </a>
          <a
            className="film-text-link"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
          >
            Facebook
          </a>
          <a
            className="film-text-link"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          >
            LinkedIn
          </a>
          <a
            className="film-text-link"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`}
          >
            X
          </a>
          <a
            className="film-text-link"
            href={`mailto:?subject=${encodeURIComponent(film.title)}&body=${encodeURIComponent(caption)}`}
          >
            Email
          </a>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="paper" disabled={busy} onClick={() => share()}>
            Share with your device
          </Button>
          <Button variant="paper" onClick={() => copy(url, "Link copied.")}>
            Copy link
          </Button>
          <Button variant="paper" onClick={() => copy(caption, "Caption copied.")}>
            Copy caption
          </Button>
          {film.downloads_enabled && film.video_url && (
            <>
              <Button variant="paper" disabled={busy} onClick={() => share(true)}>
                {busy ? "Preparing…" : "Share video file"}
              </Button>
            </>
          )}
        </div>
        <p className="break-all text-sm select-all">{url}</p>
        <p className="text-xs text-muted-foreground">
          Opening WhatsApp or another sharing page does not mean the letter was sent.
        </p>
        <p role="status">{message}</p>
      </DialogContent>
    </Dialog>
  );
}
