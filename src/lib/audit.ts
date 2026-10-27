import { supabase } from "@/integrations/supabase/client";

/** Writes an entry to the admin audit trail; RLS requires actor_id = auth.uid(). */
export async function writeAudit(action: string, target: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("audit_log").insert({
    action,
    target,
    actor_id: user.id,
    actor_email: user.email ?? null,
  });
}
