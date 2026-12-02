import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Emblem } from "@/components/site/Emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin_/login")({
  head: () => seo("High Command Portal Login", "Restricted access — CJTS High Command personnel portal."),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoading(false);
      toast.error("Access denied — invalid credentials.");
      return;
    }
    const { data: roles } = await supabase.from("user_roles").select("role");
    setLoading(false);
    if (!roles || roles.length === 0) {
      await supabase.auth.signOut();
      toast.error("This account has no command assignment. Contact the High Command ICT desk.");
      return;
    }
    navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="grid-bg flex min-h-screen items-center justify-center bg-navy px-4">
      <form onSubmit={signIn} className="w-full max-w-sm border border-border bg-card p-8">
        <div className="flex flex-col items-center text-center">
          <Emblem className="h-14 w-14" />
          <h1 className="mt-4 font-display text-xl font-black uppercase">High Command Portal</h1>
          <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">Restricted — Authorized Personnel Only</p>
        </div>
        <div className="mt-8 space-y-4">
          <div>
            <Label htmlFor="email">Official Email</Label>
            <Input id="email" type="email" className="mt-2" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" className="mt-2" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <Button type="submit" variant="hero" className="w-full" disabled={loading}>
            <Lock /> {loading ? "Authenticating…" : "Authenticate"}
          </Button>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          All access attempts are logged and audited. Unauthorized access is a prosecutable offence.
        </p>
        <div className="mt-4 text-center">
          <Link to="/" className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-primary">
            ← Return to Public Portal
          </Link>
        </div>
      </form>
    </div>
  );
}
