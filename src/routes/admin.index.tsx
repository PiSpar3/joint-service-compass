import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, ShieldCheck, Siren, Users } from "lucide-react";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";
import { Route as AdminRoute } from "./admin";

export const Route = createFileRoute("/admin/")({
  head: () => seo("Command Overview", "CJTS High Command operations overview."),
  component: Overview,
});

function Overview() {
  const { staff } = AdminRoute.useRouteContext();
  const isAdmin = staff.roles.some((r) => r.role === "super_admin");
  const todayIso = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();

  const { data } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [tipsRes, appsRes, personnelRes, vlogsTodayRes, vlogsRecentRes, auditRes] = await Promise.all([
        supabase.from("intelligence_tips").select("state, status, threat_level"),
        supabase.from("recruitment_applications").select("state_of_origin, vetting_status"),
        supabase.from("personnel").select("state_command, status"),
        supabase.from("verification_logs").select("found").gte("created_at", todayIso),
        supabase.from("verification_logs").select("service_number, found, created_at").order("created_at", { ascending: false }).limit(15),
        isAdmin
          ? supabase.from("audit_log").select("actor_email, action, target, created_at").order("created_at", { ascending: false }).limit(20)
          : Promise.resolve({ data: [] as { actor_email: string | null; action: string; target: string | null; created_at: string }[] }),
      ]);
      const tips = tipsRes.data ?? [];
      const apps = appsRes.data ?? [];
      const personnel = personnelRes.data ?? [];
      const vlogsToday = vlogsTodayRes.data ?? [];

      const byState = new Map<string, { activeOfficers: number; openTips: number; pendingApps: number }>();
      const touch = (s: string) => {
        if (!byState.has(s)) byState.set(s, { activeOfficers: 0, openTips: 0, pendingApps: 0 });
        return byState.get(s)!;
      };
      for (const p of personnel) if (p.status === "ACTIVE") touch(p.state_command).activeOfficers += 1;
      for (const t of tips) if (t.status !== "RESOLVED") touch(t.state).openTips += 1;
      for (const a of apps) if (a.vetting_status === "UNDER_REVIEW") touch(a.state_of_origin).pendingApps += 1;

      return {
        newTips: tips.filter((t) => t.status === "NEW").length,
        criticalTips: tips.filter((t) => t.status !== "RESOLVED" && t.threat_level === "CRITICAL").length,
        pendingApps: apps.filter((a) => a.vetting_status === "UNDER_REVIEW").length,
        activePersonnel: personnel.filter((p) => p.status === "ACTIVE").length,
        lookupsToday: vlogsToday.length,
        notFoundToday: vlogsToday.filter((v) => !v.found).length,
        stateSummary: Array.from(byState.entries()).sort((a, b) => b[1].activeOfficers - a[1].activeOfficers),
        vlogs: vlogsRecentRes.data ?? [],
        audit: auditRes.data ?? [],
      };
    },
  });

  const cards = [
    { icon: Users, label: "Active Personnel", value: data?.activePersonnel, sub: "Manage directory & IDs", to: "/admin/personnel" as const },
    { icon: ClipboardList, label: "Applications Under Review", value: data?.pendingApps, sub: "Vet enlistments", to: "/admin/applications" as const },
    {
      icon: Siren,
      label: "New Intelligence Tips",
      value: data?.newTips,
      sub: data && data.criticalTips > 0 ? `${data.criticalTips} critical open` : "Operations room",
      to: "/admin/tips" as const,
    },
  ];

  return (
    <div>
      <div className="eyebrow">High Command</div>
      <h1 className="mt-1 text-2xl font-black uppercase">Operations Overview</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ icon: I, label, value, sub, to }) => (
          <Link key={label} to={to} className="block border border-border bg-card p-6 transition-colors hover:border-primary">
            <I className="h-6 w-6 text-primary" />
            <div className="mt-4 font-mono text-4xl font-bold">{value ?? "—"}</div>
            <div className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</div>
            <div className="mt-2 text-xs text-primary">{sub} →</div>
          </Link>
        ))}
        <a href="#verification-log" className="block border border-border bg-card p-6 transition-colors hover:border-primary">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <div className="mt-4 font-mono text-4xl font-bold">{data?.lookupsToday ?? "—"}</div>
          <div className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">ID Checks Today</div>
          <div className="mt-2 text-xs text-muted-foreground">
            {data ? `${data.notFoundToday} unrecognised` : "Loading…"}
          </div>
        </a>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-lg font-black uppercase">Command Activity by State</h2>
        <div className="mt-4 overflow-x-auto border border-border">
          <table className="w-full text-sm">
            <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="p-3">State Command</th>
                <th className="p-3">Active Officers</th>
                <th className="p-3">Open Tips</th>
                <th className="p-3">Pending Applications</th>
              </tr>
            </thead>
            <tbody>
              {(data?.stateSummary ?? []).map(([stateName, counts]) => (
                <tr key={stateName} className="border-t border-border">
                  <td className="p-3 font-bold">{stateName}</td>
                  <td className="p-3 font-mono">{counts.activeOfficers}</td>
                  <td className="p-3 font-mono">{counts.openTips}</td>
                  <td className="p-3 font-mono">{counts.pendingApps}</td>
                </tr>
              ))}
              {data && data.stateSummary.length === 0 && (
                <tr className="border-t border-border"><td colSpan={4} className="p-6 text-center text-muted-foreground">No records in your command scope yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="verification-log" className="mt-10">
        <h2 className="font-display text-lg font-black uppercase">Recent Public Verification Lookups</h2>
        <div className="mt-4 overflow-x-auto border border-border">
          <table className="w-full text-sm">
            <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
              <tr><th className="p-3">Time</th><th className="p-3">Service Number Queried</th><th className="p-3">Result</th></tr>
            </thead>
            <tbody>
              {(data?.vlogs ?? []).map((v, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="p-3 font-mono text-xs">{new Date(v.created_at).toLocaleString()}</td>
                  <td className="p-3 font-mono text-xs font-bold">{v.service_number}</td>
                  <td className="p-3">
                    {v.found
                      ? <span className="border border-primary bg-primary/10 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-primary">Matched</span>
                      : <span className="border border-destructive bg-destructive/10 px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-destructive">Not Found</span>}
                  </td>
                </tr>
              ))}
              {data && data.vlogs.length === 0 && (
                <tr className="border-t border-border"><td colSpan={3} className="p-6 text-center text-muted-foreground">No public verification lookups recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isAdmin && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-black uppercase">Recent Audit Trail</h2>
          <div className="mt-4 overflow-x-auto border border-border">
            <table className="w-full text-sm">
              <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
                <tr><th className="p-3">Time</th><th className="p-3">Officer</th><th className="p-3">Action</th><th className="p-3">Target</th></tr>
              </thead>
              <tbody>
                {(data?.audit ?? []).map((a, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="p-3 font-mono text-xs">{new Date(a.created_at).toLocaleString()}</td>
                    <td className="p-3">{a.actor_email}</td>
                    <td className="p-3 font-bold">{a.action}</td>
                    <td className="p-3 font-mono text-xs">{a.target}</td>
                  </tr>
                ))}
                {data && data.audit.length === 0 && (
                  <tr className="border-t border-border"><td colSpan={4} className="p-6 text-center text-muted-foreground">No audit entries yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
