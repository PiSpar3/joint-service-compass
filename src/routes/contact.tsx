import { createFileRoute } from "@tanstack/react-router";
import { Building2, Mail, Phone, Globe } from "lucide-react";
import { PageHero } from "@/components/site/SiteChrome";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact & Command Headquarters", "Reach the CJTS Headquarters Command Complex, Emergency Response Center and Public Relations Directorate."),
  component: Contact,
});

function Contact() {
  const items = [
    { icon: Building2, t: "Headquarters", d: "Headquarters Command Complex, Central Business District, FCT, Nigeria." },
    { icon: Phone, t: "Emergency Response Center", d: "112 / 0800-CJTS-HELP" },
    { icon: Mail, t: "Public Relations Directorate", d: "cjtslagosdivision@gmail.com" },
    { icon: Globe, t: "Official Portal", d: "www.cjts-portal.org" },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Command Headquarters" />
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-16 md:grid-cols-2">
        {items.map(({ icon: I, t, d }) => (
          <div key={t} className="flex gap-4 border border-border bg-card p-6">
            <I className="h-8 w-8 shrink-0 text-primary" />
            <div><div className="font-display text-lg font-black uppercase">{t}</div><p className="mt-1 text-muted-foreground">{t === "Public Relations Directorate" ? <a href="mailto:cjtslagosdivision@gmail.com" className="hover:text-primary">{d}</a> : d}</p></div>
          </div>
        ))}
      </div>
    </>
  );
}
