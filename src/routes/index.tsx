import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye, Handshake, Scale, Shield, ShieldCheck, Siren, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import parade from "@/assets/parade.jpeg.asset.json";
import inspection from "@/assets/inspection.png.asset.json";
import { seo } from "@/lib/seo";
import { NEWS } from "@/lib/news";

export const Route = createFileRoute("/")({
  head: () => seo("Safeguarding the Nation Through Vigilance and Service", "Official portal of the Civil Joint Task Service — recruitment, personnel verification and confidential intelligence reporting."),
  component: Home,
});

const PRINCIPLES = [
  { icon: Eye, t: "Vigilance", d: "Unwavering monitoring and defense of vulnerable communities." },
  { icon: Scale, t: "Integrity", d: "Strict adherence to tactical discipline, rules of engagement, and human rights standards." },
  { icon: Handshake, t: "Synergy", d: "Seamless inter-agency integration with the Military, Police, and Civil Defense networks." },
  { icon: Shield, t: "Courage", d: "Unyielding dedication to national defense and civil stability." },
];

function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <img src={parade.url} alt="CJTS officers on parade" className="absolute inset-0 h-full w-full object-cover object-top" />
        <div className="bg-hero-overlay absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 md:py-36">
          <div className="flex items-center gap-3">
            <span className="hazard-stripe h-2 w-12" />
            <span className="eyebrow">Official Portal · Federal Republic of Nigeria</span>
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-black uppercase leading-[1.05] md:text-6xl">
            Civil Joint Task Service — <span className="text-primary">Safeguarding the Nation</span> Through Vigilance and Service
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            The official auxiliary defense and community intelligence network, standing side-by-side with statutory security forces to protect territorial integrity and grassroots safety.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="lg"><Link to="/recruitment"><UserPlus /> 2026 Recruitment Portal</Link></Button>
            <Button asChild variant="tactical" size="lg"><Link to="/verify" search={{ sn: undefined }}><ShieldCheck /> Verify Personnel Clearance</Link></Button>
            <Button asChild variant="alert" size="lg"><Link to="/tip-line"><Siren /> Submit Confidential Tip</Link></Button>
          </div>
        </div>
      </section>

      <div className="border-y border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden px-4 py-3 text-sm">
          <span className="shrink-0 bg-destructive px-2 py-0.5 font-display text-xs font-bold uppercase">Advisory</span>
          <span className="truncate text-muted-foreground">CJTS does not charge any fee for recruitment. The only official application portal is www.cjts-portal.org — report fake portals via the tip line.</span>
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2">
        <div>
          <div className="eyebrow">Our Mandate</div>
          <h2 className="mt-3 text-3xl font-black uppercase">Mission</h2>
          <p className="mt-4 border-l-4 border-primary pl-4 text-lg">“To maintain state security, neutralize grassroots threats, and complement statutory armed forces through disciplined local intelligence, rapid tactical deployment, and strategic community defense.”</p>
          <h2 className="mt-10 text-3xl font-black uppercase">Vision</h2>
          <p className="mt-4 border-l-4 border-olive pl-4 text-lg text-muted-foreground">“To serve as Africa’s most trusted, organized, and integrated auxiliary paramilitary force, fostering peace, stability, and civil resilience across every sector.”</p>
          <Button asChild variant="link" className="mt-6 px-0"><Link to="/about">About the Service <ArrowRight /></Link></Button>
        </div>
        <img src={inspection.url} alt="CJTS officers during inspection" className="h-full max-h-[480px] w-full border-4 border-card object-cover" />
      </section>

      <section className="bg-section border-y border-border">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <div className="eyebrow">Core Principles</div>
          <div className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map(({ icon: I, t, d }) => (
              <div key={t} className="bg-card p-6">
                <I className="h-8 w-8 text-primary" />
                <h3 className="mt-4 text-xl font-black uppercase">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="flex items-end justify-between">
          <div>
            <div className="eyebrow">Public Relations Directorate</div>
            <h2 className="mt-3 text-3xl font-black uppercase">Latest Press Releases</h2>
          </div>
          <Link to="/media" className="hidden text-sm font-bold text-primary sm:block">All releases →</Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {NEWS.map((n) => (
            <article key={n.title} className="border border-border bg-card p-6 hover:border-primary">
              <div className="flex gap-3 text-xs"><span className="font-bold text-primary">{n.tag}</span><span className="text-muted-foreground">{n.date}</span></div>
              <h3 className="mt-2 text-lg font-bold">{n.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{n.summary}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
