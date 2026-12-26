import { useHydrated } from "@tanstack/react-router";
import { Expand } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Original artwork stays intact; the large view scrolls rather than shrinking text on phones. */
export function ArtworkPreview({
  src,
  alt,
  title,
  eager = false,
  compact = false,
  message,
}: {
  src: string;
  alt: string;
  title: string;
  eager?: boolean;
  compact?: boolean;
  /** Restore only the existing Personal Note sample wording, not invented branding. */
  message?: string;
}) {
  const hydrated = useHydrated();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="artwork-preview-trigger"
          disabled={!hydrated}
          aria-label={`Enlarge ${title}`}
        >
          {!compact && (
            <span className="artwork-square">
              <img
                src={src}
                alt={alt}
                width={1080}
                height={1080}
                loading={eager ? "eager" : "lazy"}
                fetchPriority={eager ? "high" : "auto"}
              />
              {message && <span className="artwork-sample-message">{message}</span>}
            </span>
          )}
          <span className="artwork-preview-caption">
            <Expand size={16} aria-hidden /> Enlarge the artwork
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="artwork-dialog">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          The complete original artwork. Scroll to read every detail.
        </DialogDescription>
        <div
          className="artwork-large-scroll"
          tabIndex={0}
          role="region"
          aria-label="Complete artwork"
        >
          <div className="artwork-large-sheet">
            <img src={src} alt={alt} width={1080} height={1080} />
            {message && <span className="artwork-sample-message">{message}</span>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
