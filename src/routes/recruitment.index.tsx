import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, FileWarning, UserPlus } from "lucide-react";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/recruitment/")({
  head: () => seo("Recruitment & Enlistment Portal", "2026 nationwide enlistment — General Enlistment and Direct Short Service Commission. Applications are free."),
  component: Recruitment,
});

const CATEGORIES = [
  {
    name: "General Enlistment",
    code: "GE-2026",
    who: "Citizens aged 18–30 with a minimum of SSCE (5 credits including English and Mathematics).",
    terms: "Initial 4-year engagement, renewable. Entry rank: Recruit → Field Officer II after basic training.",
    height: "Minimum height: 1.67m (male), 1.62m (female).",
  },
  {
    name: "Direct Short Service Commission (DSSC)",
    code: "DSSC-2026",
    who: "Graduates and professionals aged 22–35 — medicine, engineering, law, ICT, logistics, chaplaincy.",
    terms: "3-year commission, convertible to regular commission. Entry rank: Superintendent cadre.",
    height: "Minimum height: 1.65m (male), 1.60m (female).",
  },
];

const STEPS = [
  { t: "Submit Application", d: "Complete the online form with your NIN, educational details and guarantor information. You receive an application reference instantly." },
  { t: "Automated Eligibility Screening", d: "Your age, education and physical criteria are scored automatically against the enlistment standard." },
  { t: "Guarantor & Community Vetting", d: "Your guarantor and traditional ruler are contacted by the State Command vetting desk." },
  { t: "Physical & Medical Screening", d: "Shortlisted candidates are invited to the state screening centre with original documents." },
  { t: "Final Selection & Training", d: "Successful candidates report to the Basic Tactical Training School for 16 weeks." },
];

function Recruitment() {
  return (
    <>
      <PageHero eyebrow="2026 Nationwide Exercise" title="Recruitment & Enlistment Portal">
        The Civil Joint Task Service invites applications from disciplined, patriotic citizens for the 2026 enlistment exercise across all 36 states and the FCT.
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex flex-wrap items-center gap-3 border border-destructive/50 bg-destructive/5 p-4 text-sm">
          <FileWarning className="h-5 w-5 shrink-0 text-destructive" />
          <p><strong>Recruitment is free.</strong> CJTS never charges fees at any stage. Anyone requesting payment is a fraudster — report them via the <Link to="/tip-line" className="font-bold text-primary underline">tip line</Link>.</p>
        </div>

        <section id="categories" className="mt-16 scroll-mt-24">
          <div className="eyebrow">Entry Categories</div>
          <h2 className="mt-2 text-3xl font-black uppercase">Choose your path</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {CATEGORIES.map((c) => (
              <div key={c.code} className="border border-border bg-card p-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-black uppercase">{c.name}</h3>
                  <span className="bg-navy px-2 py-1 font-mono text-xs text-primary">{c.code}</span>
                </div>
                <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                  <li><strong className="text-foreground">Who:</strong> {c.who}</li>
                  <li><strong className="text-foreground">Terms:</strong> {c.terms}</li>
                  <li><strong className="text-foreground">Physical:</strong> {c.height}</li>
                </ul>
                <Button asChild variant="hero" className="mt-6"><Link to="/recruitment/apply"><UserPlus /> Apply under {c.code}</Link></Button>
              </div>
            ))}
          </div>
        </section>

        <section id="requirements" className="mt-20 scroll-mt-24">
          <div className="eyebrow">Requirements & Guidelines</div>
          <h2 className="mt-2 text-3xl font-black uppercase">Before you apply</h2>
          <div className="mt-8 grid gap-px bg-border md:grid-cols-2">
            <div className="bg-card p-6">
              <h3 className="font-display font-black uppercase text-primary">You must have</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Nigerian citizenship by birth and a valid National Identification Number (NIN)</li>
                <li>SSCE/NECO with at least 5 credits (GE) or HND/BSc/MBBS and above (DSSC)</li>
                <li>A guarantor of reputable standing and a traditional ruler's attestation from your community</li>
                <li>Medical fitness certified by a government hospital</li>
                <li>No criminal record; no membership of any secret society or cult</li>
              </ul>
            </div>
            <div className="bg-card p-6">
              <h3 className="font-display font-black uppercase text-destructive">Disqualifiers</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Falsified documents or impersonation (prosecutable offence)</li>
                <li>Multiple applications under different identities</li>
                <li>Prior dismissal from any security or paramilitary service</li>
                <li>Failure of guarantor or community vetting</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <div className="eyebrow">Process</div>
          <h2 className="mt-2 text-3xl font-black uppercase">Five stages to enlistment</h2>
          <ol className="mt-8 space-y-0">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-6 border-l-2 border-border pb-8 pl-6 last:pb-0">
                <span className="-ml-[37px] flex h-6 w-6 shrink-0 items-center justify-center bg-primary font-mono text-xs font-bold text-primary-foreground">{i + 1}</span>
                <div>
                  <h3 className="font-display font-black uppercase">{s.t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="lg"><Link to="/recruitment/apply"><UserPlus /> Start Application</Link></Button>
            <Button asChild variant="tactical" size="lg"><Link to="/recruitment/status"><ClipboardCheck /> Check Application Status</Link></Button>
            <Button asChild variant="link" size="lg"><Link to="/contact">Questions? Contact the Recruitment Desk <ArrowRight /></Link></Button>
          </div>
        </section>
      </div>
    </>
  );
}
