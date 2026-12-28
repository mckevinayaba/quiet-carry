import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useHydrated } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { bytesLabel, downloadDetails, type Film, type FilmDownload } from "@/lib/films/types";

const NAMES: Record<FilmDownload["kind"], string> = {
  film: "The Film",
  vertical: "Vertical Edition",
  chapter: "Short Chapter",
  image: "Image Keepsake",
  cover: "The Cover",
};
const NOTES: Record<FilmDownload["kind"], string> = {
  film: "The complete cinematic letter, exactly as it was made.",
  vertical: "The complete film for phones and WhatsApp Status.",
  chapter: "",
  image: "",
  cover: "The official cover artwork.",
};
function describe(film: Film, d: FilmDownload) {
  if (d.kind === "film")
    return film.width === film.height
      ? "The complete cinematic letter in its original square edition."
      : NOTES.film;
  // An excerpt is always named as one, so it is never mistaken for the whole letter.
  if (d.kind === "image") return d.label ? `${d.label}. Not the complete letter.` : "";
  return d.kind === "chapter" ? d.label : NOTES[d.kind];
}

/** "Take This Note With You": only files that exist, with their real details. */
export function FilmDownloadPanel({ film }: { film: Film }) {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [pdf, setPdf] = useState<{ url: string; bytes: number; pages: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const building = useRef(false);
  async function prepare() {
    if (building.current) return;
    building.current = true;
    setFailed(false);
    try {
      const { buildLetterPdf } = await import("@/lib/films/letter-pdf");
      const { blob, pages } = await buildLetterPdf(film);
      setPdf({ url: URL.createObjectURL(blob), bytes: blob.size, pages });
    } catch {
      setFailed(true);
    } finally {
      building.current = false;
    }
  }
  useEffect(() => {
    // The letter is typeset ahead of the tap, so the tap itself is a plain download.
    if (open && !pdf && !failed) void prepare();
  });
  useEffect(
    () => () => {
      if (pdf) URL.revokeObjectURL(pdf.url);
    },
    [pdf],
  );
  if (!film.downloads_enabled) return null;
  const chapters = film.downloads.filter((d) => d.kind === "chapter");
  const others = film.downloads.filter((d) => d.kind !== "chapter");
  const row = (d: FilmDownload) => (
    <li key={d.key} className="keepsake-row">
      <div>
        <h3>
          {NAMES[d.kind]} <span>— {d.format}</span>
        </h3>
        {describe(film, d) && <p>{describe(film, d)}</p>}
        <p className="keepsake-details">{downloadDetails(d)}</p>
      </div>
      <a className="pm-btn pm-btn-outline pm-btn-small" href={d.url} download={d.filename}>
        <Download aria-hidden /> Download
        <span className="sr-only">
          {" "}
          {NAMES[d.kind]} {d.label}
        </span>
      </a>
    </li>
  );
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="letter-action" disabled={!hydrated}>
          <Download aria-hidden /> Download
        </button>
      </DialogTrigger>
      <DialogContent className="keepsake-panel">
        <DialogHeader>
          <DialogTitle>Take This Note With You</DialogTitle>
          <DialogDescription>
            {film.title}. Yours to keep. No account or email needed.
          </DialogDescription>
        </DialogHeader>
        <ul className="keepsake-list">
          <li className="keepsake-row">
            <div>
              <h3>
                The Letter <span>— PDF</span>
              </h3>
              <p>The complete written letter, typeset with its date, receipt and signature.</p>
              <p className="keepsake-details" role="status">
                {pdf
                  ? `PDF · A4 · ${pdf.pages} ${pdf.pages === 1 ? "page" : "pages"} · ${bytesLabel(pdf.bytes)}`
                  : failed
                    ? "The letter could not be prepared."
                    : "Preparing your letter…"}
              </p>
            </div>
            {pdf ? (
              <a
                className="pm-btn pm-btn-primary pm-btn-small"
                href={pdf.url}
                download={`${film.slug}-letter.pdf`}
              >
                <Download aria-hidden /> Download<span className="sr-only"> The Letter PDF</span>
              </a>
            ) : failed ? (
              <button
                type="button"
                className="pm-btn pm-btn-outline pm-btn-small"
                onClick={() => void prepare()}
              >
                Try again
              </button>
            ) : null}
          </li>
          {others.filter((d) => d.kind !== "cover").map(row)}
          {chapters.length > 0 && (
            <li>
              <h3 className="keepsake-group">Short Chapters</h3>
              <ul className="keepsake-list">{chapters.map(row)}</ul>
            </li>
          )}
          {others.filter((d) => d.kind === "cover").map(row)}
        </ul>
        <p className="keepsake-footnote">
          Download saves a file to this device. “Keep on My Shelf” saves the letter privately in
          your account instead.
        </p>
      </DialogContent>
    </Dialog>
  );
}
