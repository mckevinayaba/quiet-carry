import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
export const getFilms = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({ theme: z.string().optional(), offset: z.number().int().min(0).default(0) }),
  )
  .handler(async ({ data }) =>
    (await import("./public.server")).publicFilms(data.theme, data.offset),
  );
export const getFilm = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/) }))
  .handler(async ({ data }) => (await import("./public.server")).publicFilm(data.slug));
/** The newest published letter leads the homepage; the rest follow as previous letters. */
export const getLatestLetters = createServerFn({ method: "GET" }).handler(async () => {
  const letters = await (await import("./public.server")).publicFilms(undefined, 0, 4);
  return { letters, today: (await import("./types")).editorialToday() };
});
export const getSocialLinks = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await (await import("./public.server"))
    .publicClient()
    .from("site_social_links")
    .select("*");
  if (error) throw new Error("Unable to load official links");
  return data ?? [];
});
export const filmsOptions = (theme?: string, offset = 0) =>
  queryOptions({
    queryKey: ["films", theme ?? "", offset],
    queryFn: () => getFilms({ data: { theme, offset } }),
  });
export const filmOptions = (slug: string) =>
  queryOptions({ queryKey: ["film", slug], queryFn: () => getFilm({ data: { slug } }) });
export const latestLettersOptions = () =>
  queryOptions({ queryKey: ["films", "latest"], queryFn: () => getLatestLetters() });
