import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface EmailLogRow {
  id: string;
  created_at: string;
  recipient_email: string;
  template_name: string;
  status: string;
  error_message: string | null;
}

export interface EmailStats {
  totalSubscribers: number;
  activeSubscribers: number;
  sent: number;
  pending: number;
  dlq: number;
  suppressed: number;
}

export const getEmailStats = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(
  async ({ context }): Promise<EmailStats> => {
    await (await import("./films/access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const [total, active, sent, pending, dlq, suppressed] = await Promise.all([
      supabaseAdmin.from("daily_subscribers").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("daily_subscribers").select("id", { count: "exact", head: true }).eq("active", true),
      ...["sent", "pending", "dlq", "suppressed"].map(status => supabaseAdmin.from("email_send_log").select("id", { count: "exact", head: true }).eq("status", status)),
    ]);
    if ([total, active, sent, pending, dlq, suppressed].some(r => r.error)) throw new Error("Unable to load email statistics");
    return { totalSubscribers: total.count ?? 0, activeSubscribers: active.count ?? 0, sent: sent.count ?? 0, pending: pending.count ?? 0, dlq: dlq.count ?? 0, suppressed: suppressed.count ?? 0 };
  },
);

export const getEmailLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page: z.number().int().min(0).default(0),
      status: z.string().optional(),
    }),
  )
  .handler(async ({ data, context }): Promise<{ rows: EmailLogRow[]; total: number }> => {
    await (await import("./films/access.server")).assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const PAGE_SIZE = 25;
    const from = data.page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabaseAdmin
      .from("email_send_log")
      .select("id, created_at, recipient_email, template_name, status, error_message", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (data.status && data.status !== "all") {
      query = query.eq("status", data.status);
    }

    const { data: rows, count, error } = await query;
    if (error) throw new Error("Unable to load email log");

    return { rows: (rows ?? []) as EmailLogRow[], total: count ?? 0 };
  });
