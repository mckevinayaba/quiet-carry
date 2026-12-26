import publicCover from "@/assets/public-christmas-letter-cover.asset.json";
import logo from "@/assets/brand-logo.asset.json";
import badge from "@/assets/brand-badge.asset.json";
import envelope from "@/assets/sealed-envelope.asset.json";
import collection from "@/assets/volume-collection.asset.json";
import stationery from "@/assets/signature-stationery.asset.json";

export const studioArtwork = {
  logo: logo.url,
  badge: badge.url,
  envelope: envelope.url,
  collection: collection.url,
  stationery: stationery.url,
};
export const studioShareImage = `https://thenoteyouneeded.today${badge.url}`;
// Public introduction only. Prices here are editorial copy, never a payment authority.
export const studioFormats = [
  {
    id: "personal-note",
    name: "The Personal Note",
    price: "R129",
    line: "A little paper. A lot of meaning.",
    summary:
      "An original personal letter, thoughtfully written and presented as a beautiful digital keepsake.",
    cta: "Create a note",
    description:
      "An original personal note, written from what you wish you could say. Thoughtfully designed as digital stationery.",
    includes: ["Original writing", "JPG / PNG and accessible text", "One revision included"],
  },
  {
    id: "words-in-motion",
    name: "Your Words in Motion",
    price: "R199",
    line: "Your words, given a little movement.",
    summary:
      "Already have a message? We bring your words to life with handwritten animation, music and our signature film style.",
    cta: "Create a film",
    description:
      "Your own wording, arranged into a quiet signature envelope film with an authorised soundtrack.",
    includes: [
      "Your supplied words",
      "Vertical and square MP4, up to 90 seconds",
      "One revision included",
    ],
  },
  {
    id: "signature-film",
    name: "The Signature Film",
    price: "R349",
    line: "For the things a message cannot hold.",
    summary:
      "Share the story behind your feelings. We craft the words, seek your approval and produce a bespoke cinematic gift.",
    cta: "Commission a film",
    description:
      "Original writing and a personal film, carefully shaped from your story. You approve the exact message before production.",
    includes: [
      "Original writing and film",
      "Vertical and square MP4, plus readable text",
      "Up to 90 seconds · one revision included",
    ],
  },
] as const;
// The permanent public letter used wherever the site offers a sample to open.
export const sampleLetterSlug = "somewhere-this-christmas";

// Approved public sample artwork, not a private commissioned portfolio.
export const studioPublicSample = {
  title: "Somewhere, This Christmas",
  slug: sampleLetterSlug,
  poster_url: publicCover.url,
};
