import { createFileRoute } from "@tanstack/react-router";
import { studioArtwork } from "@/lib/studio";

// Keep existing public share-image URLs working without copying media into source.
export const Route = createFileRoute("/og-image.png")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 302,
          headers: {
            Location: new URL(studioArtwork.badge, request.url).href,
            "Cache-Control": "public, max-age=3600",
          },
        }),
      HEAD: ({ request }) =>
        new Response(null, {
          status: 302,
          headers: {
            Location: new URL(studioArtwork.badge, request.url).href,
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});
