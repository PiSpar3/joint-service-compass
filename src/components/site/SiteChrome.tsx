import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ChevronDown, Lock, Menu, Phone, X } from "lucide-react";
import { Emblem } from "./Emblem";

type NavItem = { label: string; to: string; children?: { label: string; to: string; hash?: string }[] };

export const NAV: NavItem[] = [
  { label: "Home", to: "/" },
  {
    label: "About",
    to: "/about",
    children: [
      { label: "History & Mission", to: "/about", hash: "mission" },
      { label: "Leadership & High Command", to: "/about", hash: "leadership" },
      { label: "Organizational Structure", to: "/about", hash: "structure" },
      { label: "Legal Framework & Mandate", to: "/about", hash: "legal" },
    ],
  },
  {
    label: "Operations",
    to: "/operations",
    children: [
      { label: "Tactical Field Operations", to: "/operations", hash: "tactical" },
      { label: "Counter-Insurgency & Intelligence", to: "/operations", hash: "intel" },
      { label: "Joint Taskforces", to: "/operations", hash: "joint" },
      { label: "Community Defense & Logistics", to: "/operations", hash: "community" },
    ],
  },
  {
    label: "Recruitment",
    to: "/recruitment",
    children: [
      { label: "General Enlistment", to: "/recruitment", hash: "categories" },
      { label: "Direct Short Service Commission", to: "/recruitment", hash: "categories" },
      { label: "Requirements & Guidelines", to: "/recruitment", hash: "requirements" },
      { label: "Apply Now", to: "/recruitment/apply" },
      { label: "Application Status Check", to: "/recruitment/status" },
    ],
  },
  {
    label: "Media",
    to: "/media",
    children: [
      { label: "Official Press Releases", to: "/media", hash: "press" },
      { label: "Security Advisories", to: "/media", hash: "advisories" },
      { label: "Gallery & Video Archive", to: "/media", hash: "gallery" },
      { label: "Operational Bulletins", to: "/media", hash: "bulletins" },
    ],
  },
  {
    label: "Public Services",
    to: "/verify",
    children: [
      { label: "Personnel ID Verification", to: "/verify" },
      { label: "Anonymous Tip Line", to: "/tip-line" },
      { label: "Missing & Wanted Persons", to: "/registry" },
    ],
  },
  { label: "Contact", to: "/contact" },
];

export function TopBar() {
  return (
    <div className="bg-navy text-xs border-b border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <div className="flex items-center gap-4">
          <a href="tel:112" className="flex items-center gap-1.5 font-bold text-destructive">
            <Phone className="h-3.5 w-3.5" /> Emergency: 112 / 0800-CJTS-HELP
          </a>
          <Link to="/media" hash="advisories" className="hidden items-center gap-1.5 text-primary sm:flex">
            <AlertTriangle className="h-3.5 w-3.5" /> Security Alerts
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/admin/login" className="flex items-center gap-1.5 text-muted-foreground hover:text-primary">
            <Lock className="h-3.5 w-3.5" /> Personnel Portal
          </Link>
          <select aria-label="Language" className="bg-transparent text-muted-foreground outline-none">
            <option>English</option>
            <option>Hausa</option>
            <option>Yorùbá</option>
            <option>Igbo</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <Emblem className="h-11 w-11" />
          <div className="leading-tight">
            <div className="font-display text-lg font-black tracking-wider">CJTS</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Civil Joint Task Service</div>
          </div>
        </Link>
        <nav className="hidden items-center lg:flex">
          {NAV.map((item) => (
            <div key={item.label} className="group relative">
              <Link
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-primary" }}
                className="flex items-center gap-1 px-3 py-2 font-display text-xs font-bold uppercase tracking-wider hover:text-primary"
              >
                {item.label}
                {item.children && <ChevronDown className="h-3 w-3" />}
              </Link>
              {item.children && (
                <div className="invisible absolute left-0 top-full z-50 min-w-64 border border-border border-t-2 border-t-primary bg-popover py-2 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                  {item.children.map((c) => (
                    <Link key={c.label} to={c.to} {...(c.hash ? { hash: c.hash } : {})} className="block px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-popover lg:hidden">
          {NAV.map((item) => (
            <div key={item.label} className="border-b border-border px-4 py-2">
              <Link to={item.to} onClick={() => setOpen(false)} className="font-display text-sm font-bold uppercase">
                {item.label}
              </Link>
              {item.children?.map((c) => (
                <Link key={c.label} to={c.to} {...(c.hash ? { hash: c.hash } : {})} onClick={() => setOpen(false)} className="block py-1 pl-3 text-sm text-muted-foreground">
                  {c.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-primary bg-navy">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <Emblem className="h-12 w-12" />
            <div className="font-display text-lg font-black">CIVIL JOINT TASK SERVICE (CJTS)</div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Headquarters Command Complex, Central Business District, FCT, Nigeria.</p>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Disclaimer:</strong> The Civil Joint Task Service operates in strict compliance with state security frameworks, supporting statutory law enforcement and military authorities. Unauthorized use of CJTS uniforms, service IDs, or emblems is punishable under civil and military law.
          </p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3">Contact</div>
          <p>Emergency Response Center:<br /><span className="font-bold text-destructive">112 / 0800-CJTS-HELP</span></p>
          <p className="mt-3">Public Relations Directorate:<br /><a href="mailto:cjtslagosdivision@gmail.com" className="text-muted-foreground hover:text-primary">cjtslagosdivision@gmail.com</a></p>
          <p className="mt-3">Official Portal: <span className="text-primary">www.cjts-portal.org</span></p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3">Public Services</div>
          <ul className="space-y-2 text-muted-foreground">
            <li><Link to="/recruitment" className="hover:text-primary">2026 Recruitment Portal</Link></li>
            <li><Link to="/verify" className="hover:text-primary">Verify Personnel</Link></li>
            <li><Link to="/duty" className="hover:text-primary">Officer Duty Check-In</Link></li>
            <li><Link to="/tip-line" className="hover:text-primary">Confidential Tip Line</Link></li>
            <li><Link to="/registry" className="hover:text-primary">Missing & Wanted Persons</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Command Headquarters</Link></li>
          </ul>
        </div>
      </div>
      <div className="hazard-stripe h-1.5 opacity-60" />
      <div className="py-4 text-center text-xs text-muted-foreground">© 2026 Civil Joint Task Service. All Rights Reserved.</div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="grid-bg relative border-b border-border bg-navy">
      <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="mt-3 max-w-4xl text-3xl font-black uppercase md:text-5xl">{title}</h1>
        {children && <div className="mt-5 max-w-3xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </section>
  );
}
