import { createFileRoute } from "@tanstack/react-router";
import { Crosshair, Radar, Users, Truck } from "lucide-react";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";
import inspection from "@/assets/inspection.png.asset.json";

export const Route = createFileRoute("/operations")({
  head: () => seo("Operations & Units", "Tactical field operations, counter-insurgency and intelligence, joint taskforces and community defense."),
  component: Ops,
});

const UNITS = [
  { id: "tactical", icon: Crosshair, t: "Tactical Field Operations", d: "Rapid deployment teams providing patrols, checkpoints and response support to statutory forces in high-risk sectors." },
  { id: "intel", icon: Radar, t: "Counter-Insurgency & Intelligence", d: "Grassroots intelligence gathering, reconnaissance and threat analysis feeding directly into joint command." },
  { id: "joint", icon: Users, t: "Joint Taskforces", d: "Integrated taskforces operating alongside the Military, Police and Civil Defense under unified command." },
  { id: "community", icon: Truck, t: "Community Defense & Logistics", d: "Supply chain, community sensitization and protection of critical infrastructure, schools and markets." },
];

function Ops() {
  return (
    <>
      <PageHero eyebrow="Operations & Units" title="Rapid, disciplined, integrated" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 md:grid-cols-2">
        {UNITS.map(({ id, icon: I, t, d }) => (
          <section id={id} key={id} className="border border-border bg-card p-8">
            <I className="h-10 w-10 text-primary" />
            <h2 className="mt-4 text-2xl font-black uppercase">{t}</h2>
            <p className="mt-3 text-muted-foreground">{d}</p>
          </section>
        ))}
        <img src={inspection.url} alt="Officers in formation" className="w-full border-4 border-card object-cover md:col-span-2 md:h-96" />
      </div>
    </>
  );
}
