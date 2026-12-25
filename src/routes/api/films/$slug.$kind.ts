import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/films/$slug/$kind")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        (await import("@/lib/films/media.server")).serveFilmMedia(
          request,
          params.slug,
          params.kind,
        ),
      HEAD: async ({ request, params }) =>
        (await import("@/lib/films/media.server")).serveFilmMedia(
          request,
          params.slug,
          params.kind,
        ),
    },
  },
});
