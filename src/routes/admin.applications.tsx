import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Eye, RotateCcw, Search, ShieldX, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { writeAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
  const [search, setSearch] = useState("");
  const [inspecting, setInspecting] = useState<Application | null>(null);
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
  const q = search.trim().toLowerCase();
  const filtered = list.filter(
    (a) =>
      (vettingFilter === "ALL" || a.vetting_status === vettingFilter) &&
      (!q ||
        a.application_ref.toLowerCase().includes(q) ||
        a.full_name.toLowerCase().includes(q) ||
        a.nin.includes(q) ||
        a.state_of_origin.toLowerCase().includes(q)),
  );
  const pending = list.filter((a) => a.vetting_status === "UNDER_REVIEW").length;

  async function update(a: Application, patch: Partial<Application>, auditAction: string, message: string) {
    setBusy(true);
    const { error } = await supabase.from("recruitment_applications").update(patch).eq("id", a.id);
    setBusy(false);
    if (error) { toast.error("Update failed: " + error.message); return; }
    await writeAudit(auditAction, `${a.application_ref} · ${a.full_name}`);
    toast.success(message);
    setInspecting((cur) => (cur && cur.id === a.id ? { ...cur, ...patch } : cur));
    queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  function shortlist(a: Application) {
    void update(
      a,
      { vetting_status: "SHORTLISTED" },
      "APPLICATION_SHORTLISTED",
      "Candidate shortlisted for screening. Their public status check now shows Shortlisted.",
    );
  }

  return (
    <div>
      <div className="eyebrow">e-Recruitment</div>
      <h1 className="mt-1 text-2xl font-black uppercase">Application Vetting</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review candidate dossiers and eligibility scores, verify guarantors, and shortlist candidates for screening.
        Status updates are reflected immediately on the public application status check.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="w-64 pl-9" placeholder="Search ref, name, NIN, state" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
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
                    <Button variant="outline" size="sm" onClick={() => setInspecting(a)}>
                      <Eye /> Review
                    </Button>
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
                    {a.vetting_status !== "UNDER_REVIEW" && (
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => update(a, { vetting_status: "UNDER_REVIEW" }, "APPLICATION_REOPENED", "Application returned to review.")}>
                        <RotateCcw /> Reopen
                      </Button>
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

      <Dialog open={!!inspecting} onOpenChange={(o) => { if (!o) setInspecting(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display uppercase">Candidate Dossier — {inspecting?.application_ref}</DialogTitle>
          </DialogHeader>
          {inspecting && (
            <div className="space-y-6 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <div className="text-lg font-bold">{inspecting.full_name}</div>
                  <div className="text-xs text-muted-foreground">{label(inspecting.category)} · Submitted {new Date(inspecting.created_at).toLocaleString()}</div>
                </div>
                <span className={`border px-2.5 py-1 font-mono text-xs font-bold ${scoreBadge(inspecting.eligibility_score)}`}>
                  Score {inspecting.eligibility_score}/100
                </span>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div><dt className="eyebrow">NIN</dt><dd className="mt-1 font-mono">{inspecting.nin}</dd></div>
                <div><dt className="eyebrow">Date of Birth</dt><dd className="mt-1 font-mono">{inspecting.date_of_birth}</dd></div>
                <div><dt className="eyebrow">Gender / Height</dt><dd className="mt-1">{inspecting.gender} · {inspecting.height_m} m</dd></div>
                <div><dt className="eyebrow">Contact</dt><dd className="mt-1">{inspecting.email} · {inspecting.phone}</dd></div>
                <div><dt className="eyebrow">Origin</dt><dd className="mt-1">{inspecting.state_of_origin} · {inspecting.lga}</dd></div>
                <div><dt className="eyebrow">Education</dt><dd className="mt-1">{inspecting.education} · {inspecting.olevel_credits} O'Level credits</dd></div>
                <div><dt className="eyebrow">Guarantor</dt><dd className="mt-1">{inspecting.guarantor_name} ({inspecting.guarantor_phone})</dd></div>
                <div><dt className="eyebrow">Traditional Ruler / Endorser</dt><dd className="mt-1">{inspecting.traditional_ruler}</dd></div>
                {inspecting.medical_notes && (
                  <div className="sm:col-span-2"><dt className="eyebrow">Medical Notes</dt><dd className="mt-1 text-muted-foreground">{inspecting.medical_notes}</dd></div>
                )}
              </dl>
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button variant="outline" size="sm" disabled={busy} onClick={() => update(inspecting, { guarantor_status: "VERIFIED" }, "GUARANTOR_VERIFIED", "Guarantor verified.")}>
                  <BadgeCheck /> Verify Guarantor
                </Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => update(inspecting, { guarantor_status: "FAILED" }, "GUARANTOR_FAILED", "Guarantor verification failed.")}>
                  <ShieldX /> Fail Guarantor
                </Button>
                <Button variant="hero" size="sm" disabled={busy} onClick={() => shortlist(inspecting)}>
                  <ThumbsUp /> Approve / Shortlist
                </Button>
                <Button variant="destructive" size="sm" disabled={busy} onClick={() => update(inspecting, { vetting_status: "REJECTED" }, "APPLICATION_REJECTED", "Application rejected.")}>
                  <ThumbsDown /> Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
