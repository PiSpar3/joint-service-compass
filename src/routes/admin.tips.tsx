import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Save, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Route as AdminRoute } from "./admin";
import { writeAudit } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/admin/tips")({
  head: () => seo("Intelligence Operations Room", "CJTS High Command — triage and dispatch confidential intelligence tips."),
  component: TipsRoom,
});

type Tip = Database["public"]["Tables"]["intelligence_tips"]["Row"];

const THREAT_BADGE: Record<string, string> = {
  CRITICAL: "border-destructive bg-destructive/10 text-destructive",
  ELEVATED: "border-warning bg-warning/10 text-warning",
  MEDIUM: "border-warning bg-warning/5 text-warning",
  LOW: "border-muted-foreground bg-muted text-muted-foreground",
};

const STATUS_BADGE: Record<string, string> = {
  NEW: "border-destructive bg-destructive/10 text-destructive",
  DISPATCHED: "border-warning bg-warning/10 text-warning",
  RESOLVED: "border-primary bg-primary/10 text-primary",
};

function TipsRoom() {
  const { staff } = AdminRoute.useRouteContext();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [threatFilter, setThreatFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [report, setReport] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: tips } = useQuery({
    queryKey: ["admin-tips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("intelligence_tips")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Tip[];
    },
  });

  const list = tips ?? [];
  const q = search.trim().toLowerCase();
  const filtered = list.filter(
    (t) =>
      (statusFilter === "ALL" || t.status === statusFilter) &&
      (threatFilter === "ALL" || t.threat_level === threatFilter) &&
      (!q ||
        t.tracking_code.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.state.toLowerCase().includes(q) ||
        t.lga.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)),
  );
  const counts = {
    NEW: list.filter((t) => t.status === "NEW").length,
    DISPATCHED: list.filter((t) => t.status === "DISPATCHED").length,
    RESOLVED: list.filter((t) => t.status === "RESOLVED").length,
  };

  function openTip(t: Tip) {
    if (openId === t.id) { setOpenId(null); return; }
    setOpenId(t.id);
    setReport(t.field_report ?? "");
  }

  async function updateTip(t: Tip, patch: Partial<Tip>, auditAction: string, message: string) {
    setBusy(true);
    const { error } = await supabase.from("intelligence_tips").update(patch).eq("id", t.id);
    setBusy(false);
    if (error) { toast.error("Update failed: " + error.message); return; }
    await writeAudit(auditAction, `${t.tracking_code} · ${t.state}`);
    toast.success(message);
    queryClient.invalidateQueries({ queryKey: ["admin-tips"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  return (
    <div>
      <div className="eyebrow">Intelligence</div>
      <h1 className="mt-1 text-2xl font-black uppercase">Operations Room</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Triage anonymous tips, attach field reports, and dispatch confirmed intelligence to state commands.
        {staff.roles[0]?.state && ` Your access is limited to ${staff.roles[0].state}.`}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="w-60 pl-9" placeholder="Search code, state, category" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="DISPATCHED">Dispatched</SelectItem>
            <SelectItem value="RESOLVED">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={threatFilter} onValueChange={setThreatFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All threat levels</SelectItem>
            <SelectItem value="CRITICAL">Critical</SelectItem>
            <SelectItem value="ELEVATED">Elevated</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
          </SelectContent>
        </Select>
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {counts.NEW} new · {counts.DISPATCHED} dispatched · {counts.RESOLVED} resolved
        </div>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="p-3">Tracking Code</th>
              <th className="p-3">Category</th>
              <th className="p-3">Threat</th>
              <th className="p-3">Location</th>
              <th className="p-3">Status</th>
              <th className="p-3">Filed</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <Fragment key={t.id}>
                <tr className="cursor-pointer border-t border-border hover:bg-accent" onClick={() => openTip(t)}>
                  <td className="p-3 font-mono text-xs">{t.tracking_code}</td>
                  <td className="p-3 font-bold">{t.category}</td>
                  <td className="p-3">
                    <span className={`border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest ${THREAT_BADGE[t.threat_level] ?? ""}`}>
                      {t.threat_level}
                    </span>
                  </td>
                  <td className="p-3">{t.state} · {t.lga}</td>
                  <td className="p-3">
                    <span className={`border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest ${STATUS_BADGE[t.status] ?? ""}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs">{new Date(t.created_at).toLocaleDateString()}</td>
                  <td className="p-3"><ChevronDown className={`h-4 w-4 transition ${openId === t.id ? "rotate-180" : ""}`} /></td>
                </tr>
                {openId === t.id && (
                  <tr className="border-t border-border bg-card">
                    <td colSpan={7} className="p-4">
                      <div className="max-w-3xl space-y-4">
                        <div>
                          <div className="eyebrow">Public Report</div>
                          <p className="mt-1 text-sm leading-relaxed">{t.description}</p>
                          {t.landmark && <p className="mt-1 text-xs text-muted-foreground">Landmark: {t.landmark}</p>}
                          {Array.isArray(t.attachments) && t.attachments.length > 0 && (
                            <p className="mt-1 text-xs text-muted-foreground">{t.attachments.length} attachment(s) on file.</p>
                          )}
                        </div>
                        <div>
                          <div className="eyebrow">Field Report (internal)</div>
                          <Textarea
                            className="mt-2 min-h-24"
                            value={report}
                            onChange={(e) => setReport(e.target.value)}
                            placeholder="Verification findings, units contacted, actions ordered…"
                            maxLength={4000}
                          />
                          <Button
                            variant="tactical"
                            size="sm"
                            className="mt-2"
                            disabled={busy}
                            onClick={() => updateTip(t, { field_report: report }, "TIP_REPORT_UPDATED", "Field report saved.")}
                          >
                            <Save /> Save Report
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {t.status !== "DISPATCHED" && (
                            <Button variant="alert" size="sm" disabled={busy} onClick={() => updateTip(t, { status: "DISPATCHED" }, "TIP_DISPATCHED", "Tip dispatched to state command.")}>
                              <Send /> Dispatch to State Command
                            </Button>
                          )}
                          {t.status !== "RESOLVED" && (
                            <Button variant="hero" size="sm" disabled={busy} onClick={() => updateTip(t, { status: "RESOLVED" }, "TIP_RESOLVED", "Tip marked resolved.")}>
                              Mark Resolved
                            </Button>
                          )}
                          {t.status !== "NEW" && (
                            <Button variant="outline" size="sm" disabled={busy} onClick={() => updateTip(t, { status: "NEW" }, "TIP_REOPENED", "Tip reopened.")}>
                              Reopen
                            </Button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr className="border-t border-border"><td colSpan={7} className="p-8 text-center text-muted-foreground">No tips match this filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
