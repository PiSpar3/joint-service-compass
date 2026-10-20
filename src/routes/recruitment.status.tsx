import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ClipboardCheck, SearchX } from "lucide-react";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/recruitment/status")({
  head: () => seo("Application Status Check", "Check your CJTS 2026 enlistment application status with your reference and NIN."),
  component: StatusCheck,
});

type AppStatus = {
  application_ref: string;
  full_name: string;
  category: string;
  vetting_status: string;
  guarantor_status: string;
  created_at: string;
};

const VETTING_LABEL: Record<string, string> = {
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted for Screening",
  REJECTED: "Not Successful",
};

function StatusCheck() {
  const [ref, setRef] = useState("");
  const [nin, setNin] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AppStatus | null | "NONE">(null);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const { data } = await supabase.rpc("application_status", { _ref: ref, _nin: nin });
    setLoading(false);
    setResult(data && data.length > 0 ? (data[0] as AppStatus) : "NONE");
  }

  return (
    <>
      <PageHero eyebrow="2026 Enlistment" title="Application Status Check">
        Enter your application reference and NIN exactly as submitted.
      </PageHero>
      <div className="mx-auto max-w-2xl px-4 py-16">
        <form onSubmit={check} className="space-y-5 border border-border bg-card p-6">
          <div>
            <Label htmlFor="ref">Application Reference</Label>
            <Input id="ref" className="mt-2 font-mono uppercase" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="CJTS-APP-2026-XXXXXX" required />
          </div>
          <div>
            <Label htmlFor="nin">NIN</Label>
            <Input id="nin" className="mt-2" value={nin} onChange={(e) => setNin(e.target.value)} inputMode="numeric" maxLength={11} placeholder="11 digits" required />
          </div>
          <Button type="submit" variant="hero" disabled={loading}>
            <ClipboardCheck /> {loading ? "Checking…" : "Check Status"}
          </Button>
        </form>

        {result === "NONE" && (
          <div className="mt-8 flex items-start gap-3 border-2 border-destructive bg-destructive/10 p-6">
            <SearchX className="h-6 w-6 shrink-0 text-destructive" />
            <p className="text-sm text-muted-foreground">
              <strong className="text-destructive">No matching application.</strong> Confirm the reference and NIN are exactly as submitted. If the problem persists, contact the Recruitment Desk.
            </p>
          </div>
        )}

        {result && result !== "NONE" && (
          <div className="mt-8 border-2 border-primary bg-primary/5 p-6">
            <div className="font-mono text-xs text-muted-foreground">{result.application_ref}</div>
            <h2 className="mt-1 text-xl font-black uppercase">{result.full_name}</h2>
            <div className="mt-1 text-sm text-muted-foreground">
              {result.category === "DSSC" ? "Direct Short Service Commission" : "General Enlistment"} · Applied {new Date(result.created_at).toLocaleDateString()}
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="border border-border bg-card p-4">
                <dt className="eyebrow">Vetting Status</dt>
                <dd className="mt-1 font-display text-lg font-black uppercase text-primary">{VETTING_LABEL[result.vetting_status] ?? result.vetting_status}</dd>
              </div>
              <div className="border border-border bg-card p-4">
                <dt className="eyebrow">Guarantor Verification</dt>
                <dd className="mt-1 font-display text-lg font-black uppercase">{result.guarantor_status.replace(/_/g, " ")}</dd>
              </div>
            </dl>
            {result.vetting_status === "SHORTLISTED" && (
              <p className="mt-4 border-t border-border pt-4 text-sm font-bold text-primary">
                Congratulations — watch your email and phone for your screening invitation. Bring all original documents.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
