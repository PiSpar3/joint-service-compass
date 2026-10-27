import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, ShieldX, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { writeAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/admin/applications")({
  head: () => seo("e-Recruitment Vetting", "CJTS High Command — vet enlistment applications and verify guarantors."),
  component: Vetting,
});

type Application = Database["public"]["Tables"]["recruitment_applications"]["Row"];

const VETTING_BADGE: Record<string, string> = {
  UNDER_REVIEW: "border-warning bg-warning/10 text-warning",
  SHORTLISTED: "border-primary bg-primary/10 text-primary",
  REJECTED: "border-destructive bg-destructive/10 text-destructive",
};

const GUARANTOR_BADGE: Record<string, string> = {
  PENDING_VERIFICATION: "border-warning bg-warning/5 text-warning",
  VERIFIED: "border-primary bg-primary/10 text-primary",
  FAILED: "border-destructive bg-destructive/10 text-destructive",
};

function scoreBadge(score: number) {
  if (score >= 80) return "border-primary bg-primary/10 text-primary";
  if (score >= 50) return "border-warning bg-warning/10 text-warning";
  return "border-destructive bg-destructive/10 text-destructive";
}

function label(v: string) {
  return v.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function Vetting() {
  const queryClient = useQueryClient();
  const [vettingFilter, setVettingFilter] = useState("ALL");
  const [busy, setBusy] = useState(false);

  const { data: apps } = useQuery({
    queryKey: ["admin-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recruitment_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Application[];
    },
  });

  const list = apps ?? [];
  const filtered = list.filter((a) => vettingFilter === "ALL" || a.vetting_status === vettingFilter);
  const pending = list.filter((a) => a.vetting_status === "UNDER_REVIEW").length;

  async function update(a: Application, patch: Partial<Application>, auditAction: string, message: string) {
    setBusy(true);
    const { error } = await supabase.from("recruitment_applications").update(patch).eq("id", a.id);
    setBusy(false);
    if (error) { toast.error("Update failed: " + error.message); return; }
    await writeAudit(auditAction, `${a.application_ref} · ${a.full_name}`);
    toast.success(message);
    queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  function shortlist(a: Application) {
    void update(
      a,
      { vetting_status: "SHORTLISTED" },
      "APPLICATION_SHORTLISTED",
      "Screening pass issued. Candidate will be notified by SMS and email.",
    );
  }

  return (
    <div>
      <div className="eyebrow">e-Recruitment</div>
      <h1 className="mt-1 text-2xl font-black uppercase">Application Vetting</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review eligibility scores, verify guarantors, and issue screening passes. Approving an application shortlists
        the candidate for screening and queues SMS/email notification.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Select value={vettingFilter} onValueChange={setVettingFilter}>
          <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="UNDER_REVIEW">Under review</SelectItem>
            <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{pending} awaiting review</div>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="p-3">Reference</th>
              <th className="p-3">Candidate</th>
              <th className="p-3">Category</th>
              <th className="p-3">Origin</th>
              <th className="p-3">Score</th>
              <th className="p-3">Vetting</th>
              <th className="p-3">Guarantor</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-t border-border align-top">
                <td className="p-3 font-mono text-xs">{a.application_ref}</td>
                <td className="p-3">
                  <div className="font-bold">{a.full_name}</div>
                  <div className="text-xs text-muted-foreground">{a.email} · {a.phone}</div>
                </td>
                <td className="p-3">{label(a.category)}</td>
                <td className="p-3">{a.state_of_origin} · {a.lga}</td>
                <td className="p-3">
                  <span className={`border px-2 py-0.5 font-mono text-xs font-bold ${scoreBadge(a.eligibility_score)}`}>
                    {a.eligibility_score}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest ${VETTING_BADGE[a.vetting_status] ?? ""}`}>
                    {label(a.vetting_status)}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest ${GUARANTOR_BADGE[a.guarantor_status] ?? ""}`}>
                    {label(a.guarantor_status)}
                  </span>
                  <div className="mt-1 text-xs text-muted-foreground">{a.guarantor_name}</div>
                </td>
                <td className="p-3">
                  <div className="flex flex-col gap-1.5">
                    {a.guarantor_status === "PENDING_VERIFICATION" && (
                      <div className="flex gap-1.5">
                        <Button variant="outline" size="sm" disabled={busy} onClick={() => update(a, { guarantor_status: "VERIFIED" }, "GUARANTOR_VERIFIED", "Guarantor verified.")}>
                          <BadgeCheck /> Verify
                        </Button>
                        <Button variant="outline" size="sm" disabled={busy} onClick={() => update(a, { guarantor_status: "FAILED" }, "GUARANTOR_FAILED", "Guarantor verification failed.")}>
                          <ShieldX /> Fail
                        </Button>
                      </div>
                    )}
                    {a.vetting_status === "UNDER_REVIEW" && (
                      <div className="flex gap-1.5">
                        <Button variant="hero" size="sm" disabled={busy} onClick={() => shortlist(a)}>
                          <ThumbsUp /> Approve
                        </Button>
                        <Button variant="destructive" size="sm" disabled={busy} onClick={() => update(a, { vetting_status: "REJECTED" }, "APPLICATION_REJECTED", "Application rejected.")}>
                          <ThumbsDown /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr className="border-t border-border"><td colSpan={8} className="p-8 text-center text-muted-foreground">No applications match this filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
