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
    description:
      "An original personal note, written from what you wish you could say. Thoughtfully designed as digital stationery.",
    includes: ["Original writing", "JPG / PNG and accessible text", "One revision included"],
  },
  {
    id: "words-in-motion",
    name: "Your Words in Motion",
    price: "R199",
    line: "Your words, given a little movement.",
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
    description:
      "Original writing and a personal film, carefully shaped from your story. You approve the exact message before production.",
    includes: [
      "Original writing and film",
      "Vertical and square MP4, plus readable text",
      "Up to 90 seconds · one revision included",
    ],
  },
] as const;
