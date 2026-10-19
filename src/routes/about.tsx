import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About the Service", "History, mission, leadership, structure and legal mandate of the Civil Joint Task Service."),
  component: About,
});

const COMMAND = [
  "High Command Directorate",
  "Chief of Field Operations (CFO)",
  "Director of Counter-Intelligence & Reconnaissance",
  "Chief of Logistics & Supply Chain",
  "Provost Marshal & Disciplinary Council",
  "Director of Media & Public Relations (DPR)",
];

function About() {
  return (
    <>
      <PageHero eyebrow="About the Service" title="A disciplined auxiliary force for national security">
        Standing side-by-side with statutory security forces to protect territorial integrity and grassroots safety.
      </PageHero>
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16">
        <section id="mission" className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="eyebrow">History & Mission</div>
            <h2 className="mt-2 text-3xl font-black uppercase">Mission Statement</h2>
            <p className="mt-4 text-lg">“To maintain state security, neutralize grassroots threats, and complement statutory armed forces through disciplined local intelligence, rapid tactical deployment, and strategic community defense.”</p>
          </div>
          <div>
            <h2 className="mt-6 text-3xl font-black uppercase md:mt-8">Vision Statement</h2>
            <p className="mt-4 text-lg text-muted-foreground">“To serve as Africa’s most trusted, organized, and integrated auxiliary paramilitary force, fostering peace, stability, and civil resilience across every sector.”</p>
          </div>
        </section>

        <section id="leadership">
          <div className="eyebrow">Leadership & High Command</div>
          <h2 className="mt-2 text-3xl font-black uppercase">Command Structure</h2>
          <div className="mt-8 flex flex-col items-center">
            <div className="border-2 border-primary bg-card px-8 py-5 text-center">
              <div className="eyebrow">Apex</div>
              <div className="mt-1 font-display text-xl font-black uppercase">Office of the Commander General</div>
            </div>
            <div className="h-8 w-0.5 bg-primary" />
            <div className="grid w-full gap-3 border-t-2 border-primary pt-6 sm:grid-cols-2 lg:grid-cols-3">
              {COMMAND.map((c) => (
                <div key={c} className="border border-border bg-card p-5 font-display font-bold">{c}</div>
              ))}
            </div>
          </div>
        </section>

        <section id="structure">
          <div className="eyebrow">Organizational Structure</div>
          <h2 className="mt-2 text-3xl font-black uppercase">From HQ to the grassroots</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[["National HQ", "FCT Command Complex — strategy, policy, oversight."], ["State Commands", "36 state commands led by State Operations Directors."], ["LGA Units", "Local government units coordinating patrols & intelligence."], ["Community Posts", "Ward-level posts working with traditional institutions."]].map(([t, d], i) => (
              <div key={t} className="border-l-4 border-primary bg-card p-5">
                <div className="font-mono text-xs text-primary">TIER 0{i + 1}</div>
                <div className="mt-1 font-display text-lg font-black">{t}</div>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="legal" className="border border-border bg-card p-8">
          <div className="eyebrow">Legal Framework & Mandate</div>
          <h2 className="mt-2 text-3xl font-black uppercase">Operating within the law</h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            The Civil Joint Task Service operates in strict compliance with state security frameworks, supporting statutory law enforcement and military authorities. All operations follow established rules of engagement and human rights standards. Unauthorized use of CJTS uniforms, service IDs, or emblems is punishable under civil and military law.
          </p>
        </section>
      </div>
    </>
  );
}
