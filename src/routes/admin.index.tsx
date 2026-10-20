import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Siren, Users } from "lucide-react";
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

  const { data } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [tips, apps, personnel, audit] = await Promise.all([
        supabase.from("intelligence_tips").select("id", { count: "exact", head: true }).eq("status", "NEW"),
        supabase.from("recruitment_applications").select("id", { count: "exact", head: true }).eq("vetting_status", "UNDER_REVIEW"),
        supabase.from("personnel").select("id", { count: "exact", head: true }).eq("status", "ACTIVE"),
        supabase.from("audit_log").select("actor_email, action, target, created_at").order("created_at", { ascending: false }).limit(10),
      ]);
      return {
        newTips: tips.count ?? 0,
        pendingApps: apps.count ?? 0,
        activePersonnel: personnel.count ?? 0,
        audit: audit.data ?? [],
      };
    },
  });

  const cards = [
    { icon: Siren, label: "New Intelligence Tips", value: data?.newTips, to: "/admin/tips" },
    { icon: ClipboardList, label: "Applications Under Review", value: data?.pendingApps, to: "/admin/applications" },
    { icon: Users, label: "Active Personnel", value: data?.activePersonnel, to: "/admin/personnel" },
  ];

  return (
    <div>
      <div className="eyebrow">High Command</div>
      <h1 className="mt-1 text-2xl font-black uppercase">Operations Overview</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map(({ icon: I, label, value }) => (
          <div key={label} className="border border-border bg-card p-6">
            <I className="h-6 w-6 text-primary" />
            <div className="mt-4 font-mono text-4xl font-bold">{value ?? "—"}</div>
            <div className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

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
