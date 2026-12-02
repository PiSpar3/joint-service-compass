import { createFileRoute, Link, Outlet, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, ExternalLink, LayoutDashboard, LogOut, Menu, Radar, Siren, Users, X } from "lucide-react";
import { Emblem } from "@/components/site/Emblem";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

export type StaffContext = {
  email: string;
  roles: { role: "super_admin" | "state_commander" | "desk_officer"; state: string | null }[];
};

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => seo("High Command Portal", "Restricted — CJTS High Command personnel portal."),
  beforeLoad: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/admin/login" });
    const { data: roles } = await supabase.from("user_roles").select("role, state");
    if (!roles || roles.length === 0) throw redirect({ to: "/admin/login" });
    return { staff: { email: user.email ?? "", roles } as StaffContext };
  },
  component: AdminLayout,
});

const LINKS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/tracking", label: "Live Tracking", icon: Radar },
  { to: "/admin/tips", label: "Intelligence Tips", icon: Siren },
  { to: "/admin/applications", label: "Applications", icon: ClipboardList },
  { to: "/admin/personnel", label: "Personnel Registry", icon: Users },
];

function AdminLayout() {
  const { staff } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [navOpen, setNavOpen] = useState(false);
  const role = staff.roles[0] ?? { role: "desk_officer" as const, state: null };
  const roleLabel = role.role.replace(/_/g, " ").toUpperCase() + (role.state ? ` · ${role.state}` : "");

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <header className="flex items-center justify-between border-b border-border bg-navy px-4 py-3 md:hidden">
        <div className="flex items-center gap-3">
          <Emblem className="h-8 w-8" />
          <div className="leading-tight">
            <div className="font-display text-sm font-black">CJTS COMMAND</div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-primary">{roleLabel}</div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Toggle command navigation"
          onClick={() => setNavOpen((o) => !o)}
          className="border border-border p-2 text-foreground"
        >
          {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <aside
        className={`${navOpen ? "flex" : "hidden"} w-full shrink-0 flex-col border-b border-border bg-navy md:flex md:w-60 md:border-b-0 md:border-r`}
      >
        <div className="hidden items-center gap-3 border-b border-border p-4 md:flex">
          <Emblem className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-display text-sm font-black">CJTS COMMAND</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Operations Console</div>
          </div>
        </div>
        <nav className="flex-1 p-3">
          {LINKS.map(({ to, label, icon: I, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setNavOpen(false)}
                className={`mt-1 flex items-center gap-3 px-3 py-2.5 text-sm font-bold uppercase tracking-wide ${
                  active ? "border-l-2 border-primary bg-accent text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <I className="h-4 w-4" /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-4">
          <div className="truncate text-sm font-bold">{staff.email}</div>
          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-primary">{roleLabel}</div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button onClick={signOut} className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground hover:text-destructive">
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
            <Link to="/" className="flex items-center gap-1 text-xs font-bold uppercase text-muted-foreground hover:text-primary">
              Portal <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
