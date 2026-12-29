import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
const filmInput = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .max(100),
  title: z.string().trim().min(1).max(200),
  dedication: z.string().max(1000),
  letter: z.string().max(50000),
  receipt_from: z.string().max(2000),
  receipt_to: z.string().max(2000),
  receipt_date: z.string().max(200),
  receipt_total: z.string().max(2000),
  signature: z.string().max(200),
  themes: z.array(z.string()).max(13),
  related_notes: z.array(z.string()).max(20),
  publication_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  publish_at: z.string().datetime({ offset: true }),
  status: z.enum(["draft", "published", "archived"]),
  video_id: z.string().uuid().nullable(),
  poster_id: z.string().uuid().nullable(),
  seo_title: z.string().max(200),
  seo_description: z.string().max(1000),
  share_caption: z.string().max(4000),
  downloads_enabled: z.boolean(),
  excerpt: z.string().max(1000),
  signature_line: z.string().max(1000),
  description: z.string().max(2000),
  category: z.string().max(200),
  written_on: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
});
export const adminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    return { admin: true };
  });
export const listAdminFilms = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ offset: z.number().int().min(0).default(0) }))
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { data: rows, error } = await context.supabase
      .from("films")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .range(data.offset, data.offset + 23);
    if (error) throw new Error("Unable to load films");
    return (await import("./public.server")).decorateFilms(rows ?? []);
  });
export const saveFilm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(filmInput)
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.status === "published" && data.video_id)
      await (await import("./uploads.server")).verifyVideo(data.video_id);
    const { id, ...values } = data;
    const q = id
      ? supabaseAdmin.from("films").update(values).eq("id", id)
      : supabaseAdmin.from("films").insert(values);
    const { data: row, error } = await q.select().single();
    if (error)
      throw new Error(
        error.message.includes("Permanent")
          ? "A published URL cannot be changed."
          : "Unable to save. Publishing requires the complete letter and a verified cover. An attached film must be verified; the usual limit is 90 seconds and the approved founder release may be up to 7:12.",
      );
    return row;
  });
export const startFilmUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      kind: z.enum(["video", "poster"]),
      mime: z.enum(["video/mp4", "image/jpeg", "image/png", "image/webp"]),
      size: z
        .number()
        .int()
        .positive()
        .max(150 * 1024 * 1024),
    }),
  )
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    if ((data.kind === "video") !== (data.mime === "video/mp4"))
      throw new Error("Invalid media type");
    if (data.kind === "poster" && data.size > 10 * 1024 * 1024)
      throw new Error("Cover images must be under 10 MB");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const ext =
      data.mime === "video/mp4"
        ? "mp4"
        : data.mime === "image/png"
          ? "png"
          : data.mime === "image/webp"
            ? "webp"
            : "jpg";
    const path = `${id}.${ext}`;
    const { error } = await supabaseAdmin
      .from("film_media")
      .insert({ id, path, kind: data.kind, bytes: data.size });
    if (error) throw new Error("Unable to prepare upload");
    const { data: upload, error: uploadError } = await supabaseAdmin.storage
      .from("film-media")
      .createSignedUploadUrl(path, { upsert: false });
    if (uploadError) throw new Error("Unable to prepare upload");
    return { id, path, token: upload.token };
  });
export const finishFilmUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    return (await import("./uploads.server")).finishUpload(data.id);
  });
export const previewMedia = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("film_media")
      .select("path")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Media not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: url, error: e } = await supabaseAdmin.storage
      .from("film-media")
      .createSignedUrl(row.path, 600);
    if (e) throw new Error("Preview unavailable");
    return url.signedUrl;
  });
export const listEditions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ film_id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("film_editions")
      .select("id,kind,label,position,film_media(duration,width,height,bytes)")
      .eq("film_id", data.film_id)
      .order("position")
      .order("created_at");
    if (error) throw new Error("Unable to load download editions");
    return (rows ?? []).map((r) => ({
      id: r.id,
      kind: r.kind,
      label: r.label,
      position: r.position,
      duration: Number(r.film_media?.duration ?? 0),
      width: r.film_media?.width ?? 0,
      height: r.film_media?.height ?? 0,
      bytes: Number(r.film_media?.bytes ?? 0),
    }));
  });
export const addEdition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      film_id: z.string().uuid(),
      media_id: z.string().uuid(),
      kind: z.enum(["vertical", "chapter", "image"]),
      label: z.string().trim().max(120),
      position: z.number().int().min(0).max(99),
    }),
  )
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: media, error: mediaError } = await supabaseAdmin
      .from("film_media")
      .select("kind,verified")
      .eq("id", data.media_id)
      .maybeSingle();
    // An edition must be a file that was uploaded and verified, of the matching type.
    if (mediaError || !media?.verified || (media.kind === "poster") !== (data.kind === "image"))
      throw new Error("Upload and verify the file before adding it");
    const { error } = await supabaseAdmin.from("film_editions").insert(data);
    if (error) throw new Error("Unable to add this download edition");
    return { ok: true };
  });
export const removeEdition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("film_editions").delete().eq("id", data.id);
    if (error) throw new Error("Unable to remove this download edition");
    return { ok: true };
  });
export const saveSocialLinks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z
      .array(
        z.object({
          platform: z.enum([
            "Facebook",
            "Instagram",
            "TikTok",
            "YouTube",
            "Threads",
            "Pinterest",
            "WhatsApp Channel",
            "X",
          ]),
          url: z
            .string()
            .max(2000)
            .refine((s) => s === "" || /^https:\/\//.test(s)),
        }),
      )
      .max(8),
  )
  .handler(async ({ context, data }) => {
    await (await import("./access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const row of data) {
      const result = row.url
        ? await supabaseAdmin.from("site_social_links").upsert(row)
        : await supabaseAdmin.from("site_social_links").delete().eq("platform", row.platform);
      if (result.error) throw new Error("Unable to save official links");
    }
    return { ok: true };
  });
export const savedFilms = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_saved_films")
      .select("film_id")
      .eq("user_id", context.userId)
      .order("saved_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Unable to open saved films");
    const ids = (data ?? []).map((r) => r.film_id);
    if (!ids.length) return [];
    const { data: rows, error: e } = await context.supabase.from("films").select("*").in("id", ids);
    if (e) throw new Error("Unable to open saved films");
    return (await import("./public.server")).decorateFilms(rows ?? []);
  });
export const toggleSavedFilm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ film_id: z.string().uuid(), save: z.boolean() }))
  .handler(async ({ context, data }) => {
    const q = data.save
      ? context.supabase
          .from("user_saved_films")
          .upsert(
            { user_id: context.userId, film_id: data.film_id },
            { onConflict: "user_id,film_id", ignoreDuplicates: true },
          )
      : context.supabase
          .from("user_saved_films")
          .delete()
          .eq("user_id", context.userId)
          .eq("film_id", data.film_id);
    const { error } = await q;
    if (error) throw new Error("Unable to update your shelf");
    return { saved: data.save };
  });
