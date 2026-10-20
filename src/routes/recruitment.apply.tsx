import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { seo } from "@/lib/seo";
import { STATE_NAMES, STATES } from "@/lib/ng";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/recruitment/apply")({
  head: () => seo("Apply for Enlistment", "Submit your 2026 CJTS enlistment application. Free of charge — you receive an application reference instantly."),
  component: Apply,
});

const EDUCATION = ["SSCE/NECO", "ND/NCE", "HND", "BSc/BA", "MBBS", "MSc/MA", "PhD"];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Apply() {
  const [f, setF] = useState({
    full_name: "", email: "", phone: "", nin: "", date_of_birth: "", gender: "", height_m: "",
    category: "", state_of_origin: "", lga: "", education: "", olevel_credits: "", medical_notes: "",
    guarantor_name: "", guarantor_phone: "", traditional_ruler: "",
  });
  const [sending, setSending] = useState(false);
  const [ref, setRef] = useState<string | null>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const setV = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{11}$/.test(f.nin)) { toast.error("NIN must be exactly 11 digits."); return; }
    const height = parseFloat(f.height_m);
    if (!(height >= 1.4 && height <= 2.2)) { toast.error("Enter a valid height in metres, e.g. 1.75."); return; }
    setSending(true);
    const { data, error } = await supabase.rpc("submit_application", {
      _data: {
        full_name: f.full_name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim(),
        nin: f.nin,
        date_of_birth: f.date_of_birth,
        gender: f.gender,
        height_m: height,
        category: f.category,
        state_of_origin: f.state_of_origin,
        lga: f.lga,
        education: f.education,
        olevel_credits: parseInt(f.olevel_credits || "0", 10),
        medical_notes: f.medical_notes.trim(),
        guarantor_name: f.guarantor_name.trim(),
        guarantor_phone: f.guarantor_phone.trim(),
        traditional_ruler: f.traditional_ruler.trim(),
        documents: [],
      },
    });
    setSending(false);
    if (error) {
      toast.error(error.message || "Submission failed. Please review your entries and try again.");
      return;
    }
    setRef(data as string);
    window.scrollTo({ top: 0 });
  }

  if (ref) {
    return (
      <>
        <PageHero eyebrow="2026 Enlistment" title="Application Received" />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <UserPlus className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 text-2xl font-black uppercase">Your application is under review</h2>
          <p className="mt-2 text-muted-foreground">
            Save your application reference. You need it, together with your NIN, to check your status.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 border-2 border-primary bg-primary/10 p-5 font-mono text-xl font-bold tracking-widest text-primary">
            {ref}
            <button aria-label="Copy reference" onClick={() => { navigator.clipboard.writeText(ref); toast.success("Reference copied"); }}>
              <Copy className="h-5 w-5" />
            </button>
          </div>
          <Button asChild variant="tactical" className="mt-8"><Link to="/recruitment/status">Check status now</Link></Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="2026 Enlistment" title="Application for Enlistment">
        All fields marked are required. Applications are free of charge. False information is a prosecutable offence.
      </PageHero>
      <form onSubmit={submit} className="mx-auto max-w-4xl space-y-10 px-4 py-16">
        <section className="border border-border bg-card p-6">
          <h2 className="font-display text-lg font-black uppercase text-primary">1 · Personal Details</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Full Name (as on NIN)"><Input value={f.full_name} onChange={set("full_name")} required maxLength={250} /></Field>
            <Field label="National Identification Number (NIN)"><Input value={f.nin} onChange={set("nin")} required inputMode="numeric" maxLength={11} placeholder="11 digits" /></Field>
            <Field label="Email"><Input type="email" value={f.email} onChange={set("email")} required /></Field>
            <Field label="Phone"><Input value={f.phone} onChange={set("phone")} required placeholder="080…" /></Field>
            <Field label="Date of Birth"><Input type="date" value={f.date_of_birth} onChange={set("date_of_birth")} required /></Field>
            <Field label="Gender">
              <Select value={f.gender} onValueChange={setV("gender")} required>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem></SelectContent>
              </Select>
            </Field>
            <Field label="Height (metres)"><Input value={f.height_m} onChange={set("height_m")} required placeholder="e.g. 1.75" inputMode="decimal" /></Field>
            <Field label="Entry Category">
              <Select value={f.category} onValueChange={setV("category")} required>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GENERAL_ENLISTMENT">General Enlistment (GE-2026)</SelectItem>
                  <SelectItem value="DSSC">Direct Short Service Commission (DSSC-2026)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </section>

        <section className="border border-border bg-card p-6">
          <h2 className="font-display text-lg font-black uppercase text-primary">2 · Origin & Education</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="State of Origin">
              <Select value={f.state_of_origin} onValueChange={(v) => setF({ ...f, state_of_origin: v, lga: "" })} required>
                <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                <SelectContent>{STATE_NAMES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Local Government Area">
              <Select value={f.lga} onValueChange={setV("lga")} required disabled={!f.state_of_origin}>
                <SelectTrigger><SelectValue placeholder={f.state_of_origin ? "Select LGA" : "Select a state first"} /></SelectTrigger>
                <SelectContent>{(STATES[f.state_of_origin] ?? []).map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Highest Qualification">
              <Select value={f.education} onValueChange={setV("education")} required>
                <SelectTrigger><SelectValue placeholder="Select qualification" /></SelectTrigger>
                <SelectContent>{EDUCATION.map((e2) => <SelectItem key={e2} value={e2}>{e2}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="O'Level Credits (incl. English & Maths)"><Input type="number" min={0} max={9} value={f.olevel_credits} onChange={set("olevel_credits")} required /></Field>
            <div className="sm:col-span-2">
              <Field label="Medical Notes (optional)"><Textarea value={f.medical_notes} onChange={set("medical_notes")} placeholder="Any condition the medical board should know about" /></Field>
            </div>
          </div>
        </section>

        <section className="border border-border bg-card p-6">
          <h2 className="font-display text-lg font-black uppercase text-primary">3 · Guarantor & Community Attestation</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Guarantor Full Name"><Input value={f.guarantor_name} onChange={set("guarantor_name")} required /></Field>
            <Field label="Guarantor Phone"><Input value={f.guarantor_phone} onChange={set("guarantor_phone")} required /></Field>
            <div className="sm:col-span-2">
              <Field label="Traditional Ruler / Community Head (name & title)"><Input value={f.traditional_ruler} onChange={set("traditional_ruler")} required placeholder="e.g. HRH Emir of …" /></Field>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" variant="hero" size="lg" disabled={sending}>
            <UserPlus /> {sending ? "Submitting…" : "Submit Application"}
          </Button>
          <p className="text-xs text-muted-foreground">By submitting you attest that all information is true and consent to background vetting.</p>
        </div>
      </form>
    </>
  );
}
