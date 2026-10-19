import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";
import { NEWS } from "@/lib/news";
import parade from "@/assets/parade.jpeg.asset.json";
import inspection from "@/assets/inspection.png.asset.json";

export const Route = createFileRoute("/media")({
  head: () => seo("Public Relations & Media", "Official press releases, security advisories, gallery and operational bulletins from CJTS."),
  component: Media,
});

const ADVISORIES = [
  "Recruitment into CJTS is FREE. Do not pay anyone for forms, slots or placement.",
  "Always verify an officer's identity via the Personnel Verification Portal before engaging.",
  "Report suspicious movements around schools, markets and worship centres immediately.",
];

function Media() {
  return (
    <>
      <PageHero eyebrow="Public Relations & Media" title="News, advisories & bulletins" />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16">
        <section id="press">
          <h2 className="text-2xl font-black uppercase">Official Press Releases</h2>
          <div className="mt-6 space-y-3">
            {NEWS.map((n) => (
              <article key={n.title} className="border-l-4 border-primary bg-card p-5">
                <div className="flex gap-3 text-xs"><span className="font-bold text-primary">{n.tag}</span><span className="text-muted-foreground">{n.date}</span></div>
                <h3 className="mt-1 text-lg font-bold">{n.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{n.summary}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="advisories">
          <h2 className="text-2xl font-black uppercase">Security Advisories</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {ADVISORIES.map((a) => (
              <div key={a} className="border border-destructive/50 bg-destructive/10 p-5 text-sm">
                <AlertTriangle className="mb-2 h-5 w-5 text-destructive" />{a}
              </div>
            ))}
          </div>
        </section>
        <section id="gallery">
          <h2 className="text-2xl font-black uppercase">Gallery & Video Archive</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <img src={parade.url} alt="Passing-out parade" className="h-80 w-full object-cover object-top" />
            <img src={inspection.url} alt="Guard inspection" className="h-80 w-full object-cover" />
          </div>
        </section>
        <section id="bulletins">
          <h2 className="text-2xl font-black uppercase">Operational Bulletins</h2>
          <ul className="mt-6 divide-y divide-border border border-border bg-card font-mono text-sm">
            {["BUL-2026-041 · Sector 4: heightened patrols on Maiduguri–Bama axis", "BUL-2026-040 · Lagos: community watch posts expanded in Ikorodu", "BUL-2026-039 · FCT: festive season security deployment plan activated"].map((b) => (
              <li key={b} className="p-4">{b}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
