import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, EyeOff, Siren } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { seo } from "@/lib/seo";
import { STATE_NAMES, STATES, TIP_CATEGORIES } from "@/lib/ng";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/tip-line")({
  head: () => seo("Confidential Intelligence Dispatch", "Report security threats anonymously. No name, no phone number, no tracking of your identity."),
  component: TipLine,
});

function TipLine() {
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [lga, setLga] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const [statusCode, setStatusCode] = useState("");
  const [statusResult, setStatusResult] = useState<{ tracking_code: string; status: string; created_at: string } | null | "NONE">(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const { data, error } = await supabase.rpc("submit_tip", {
      _category: category,
      _state: state,
      _lga: lga,
      _landmark: landmark,
      _description: description,
      _attachments: [],
    });
    setSending(false);
    if (error) {
      toast.error(error.message.includes("Invalid details") ? "Please provide at least 20 characters of detail." : "Submission failed. Please try again.");
      return;
    }
    setCode(data as string);
    setCategory(""); setState(""); setLga(""); setLandmark(""); setDescription("");
  }

  async function checkStatus(e: React.FormEvent) {
    e.preventDefault();
    const { data } = await supabase.rpc("tip_status", { _code: statusCode });
    setStatusResult(data && data.length > 0 ? (data[0] as never) : "NONE");
  }

  if (code) {
    return (
      <>
        <PageHero eyebrow="Public Services" title="Dispatch Received" />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <Siren className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 text-2xl font-black uppercase">Your report has been logged</h2>
          <p className="mt-2 text-muted-foreground">
            Save this tracking code. It is the only way to follow up on your report — we hold no identity to link it to.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 border-2 border-primary bg-primary/10 p-5 font-mono text-2xl font-bold tracking-widest text-primary">
            {code}
            <button aria-label="Copy code" onClick={() => { navigator.clipboard.writeText(code); toast.success("Tracking code copied"); }}>
              <Copy className="h-5 w-5" />
            </button>
          </div>
          <Button variant="tactical" className="mt-8" onClick={() => setCode(null)}>Submit another report</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Public Services" title="Confidential Intelligence Dispatch">
        Report infiltration, arms movement, kidnapping risk, vandalism or unrest. Submissions are fully anonymous — no name, no phone, no account.
      </PageHero>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-3">
        <form onSubmit={submit} className="space-y-5 border border-border bg-card p-6 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm font-bold text-primary"><EyeOff className="h-4 w-4" /> 100% anonymous — nothing about you is stored.</div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Threat Category</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger className="mt-2"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{TIP_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>State</Label>
              <Select value={state} onValueChange={(v) => { setState(v); setLga(""); }} required>
                <SelectTrigger className="mt-2"><SelectValue placeholder="Select state" /></SelectTrigger>
                <SelectContent>{STATE_NAMES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>LGA</Label>
              <Select value={lga} onValueChange={setLga} required disabled={!state}>
                <SelectTrigger className="mt-2"><SelectValue placeholder={state ? "Select LGA" : "Select a state first"} /></SelectTrigger>
                <SelectContent>{(STATES[state] ?? []).map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="landmark">Nearest Landmark (optional)</Label>
              <Input id="landmark" className="mt-2" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Old motor park" maxLength={300} />
            </div>
          </div>
          <div>
            <Label htmlFor="desc">Details of Observation</Label>
            <Textarea
              id="desc"
              className="mt-2 min-h-36"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What did you observe? When? How many persons involved? Any vehicles, weapons, or directions of movement? (minimum 20 characters)"
              maxLength={5000}
              required
            />
          </div>
          <Button type="submit" variant="alert" size="lg" disabled={sending || description.length < 20}>
            <Siren /> {sending ? "Transmitting…" : "Transmit Confidential Report"}
          </Button>
        </form>

        <aside className="space-y-6">
          <div className="border border-border bg-card p-6">
            <div className="eyebrow">Follow Up</div>
            <h3 className="mt-2 font-display text-lg font-black uppercase">Check a report's status</h3>
            <form onSubmit={checkStatus} className="mt-4 space-y-3">
              <Input value={statusCode} onChange={(e) => setStatusCode(e.target.value.toUpperCase())} placeholder="TIP-XXXX-XXXXXX" className="font-mono uppercase" required />
              <Button type="submit" variant="tactical" className="w-full">Check Status</Button>
            </form>
            {statusResult === "NONE" && <p className="mt-3 text-sm text-destructive">No report found with that code.</p>}
            {statusResult && statusResult !== "NONE" && (
              <div className="mt-4 border border-border p-4 text-sm">
                <div className="font-mono text-xs text-muted-foreground">{statusResult.tracking_code}</div>
                <div className="mt-1 font-display text-lg font-black uppercase text-primary">{statusResult.status}</div>
                <div className="text-xs text-muted-foreground">Filed {new Date(statusResult.created_at).toLocaleDateString()}</div>
              </div>
            )}
          </div>
          <div className="border border-destructive/50 bg-destructive/5 p-6 text-sm">
            <div className="font-display font-black uppercase text-destructive">Life-threatening emergency?</div>
            <p className="mt-2 text-muted-foreground">Do not use this form. Call the national emergency line <strong className="text-foreground">112</strong> immediately.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
