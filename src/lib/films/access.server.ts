import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export async function assertAdmin(client: SupabaseClient<Database>, userId: string) {
  const { error: claimError } = await client.rpc("claim_film_admin");
  if (claimError) throw new Error("Unable to verify administrator access");
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Administrator access required");
}
