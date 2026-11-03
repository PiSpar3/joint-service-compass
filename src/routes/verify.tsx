import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, QrCode, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { PageHero } from "@/components/site/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { seo } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/verify")({
  validateSearch: (search: Record<string, unknown>): { sn?: string } => ({
    sn: typeof search["sn"] === "string" ? (search["sn"] as string).slice(0, 20) : undefined,
  }),
  head: () => seo("Personnel Verification Portal", "Verify the service status and clearance of any CJTS officer by service number — now with a scannable QR clearance seal."),
  component: Verify,
});

type Person = {
  service_number: string;
  full_name: string;
  rank: string;
  state_command: string;
  lga_unit: string;
  status: string;
  enlistment_date: string;
  clearance_id: string;
};

// Only rendered after a client-side lookup, so touching window here is safe.
const qrUrl = (serviceNumber: string) =>
  `${window.location.origin}/verify?sn=${encodeURIComponent(serviceNumber)}`;

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "border-primary bg-primary/10 text-primary",
  SUSPENDED: "border-destructive bg-destructive/10 text-destructive",
  DISCHARGED: "border-destructive bg-destructive/10 text-destructive",
  DECEASED: "border-muted-foreground bg-muted text-muted-foreground",
};

function Verify() {
  const { sn: prefillSn } = Route.useSearch();
  const [sn, setSn] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Person | null | "NOT_FOUND">(null);
  const checkedRef = useRef<string | null>(null);

  async function runCheck(value: string) {
    setLoading(true);
    setResult(null);
    const { data, error } = await supabase.rpc("verify_personnel", { _service_number: value });
    setLoading(false);
    if (error || !data || data.length === 0) setResult("NOT_FOUND");
    else setResult(data[0] as Person);
  }

  useEffect(() => {
    if (prefillSn && checkedRef.current !== prefillSn) {
      checkedRef.current = prefillSn;
      setSn(prefillSn);
      void runCheck(prefillSn);
    }
  }, [prefillSn]);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    if (!sn.trim()) return;
    void runCheck(sn.trim());
  }

  return (
    <>
      <PageHero eyebrow="Public Services" title="Personnel Verification Portal">
        Confirm the identity and duty status of any officer presenting a CJTS service number. Every lookup is logged,
        and each verified record carries a scannable clearance seal.
      </PageHero>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <form onSubmit={check} className="border border-border bg-card p-6">
          <label className="eyebrow" htmlFor="sn">Service Number</label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Input
              id="sn"
              value={sn}
              onChange={(e) => setSn(e.target.value.toUpperCase())}
              placeholder="e.g. CJTS-2026-8942"
              className="font-mono uppercase"
              maxLength={20}
              required
            />
            <Button type="submit" variant="hero" disabled={loading}>
              <Search /> {loading ? "Checking…" : "Verify Officer"}
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            The service number is printed on the officer's ID card and clearance certificate. Scanning the QR seal on
            an officer's ID card brings you back to this page with the number pre-filled.
          </p>
        </form>

        {result === "NOT_FOUND" && (
          <div className="mt-8 border-2 border-destructive bg-destructive/10 p-6">
            <div className="flex items-center gap-3 font-display text-lg font-black uppercase text-destructive">
              <ShieldAlert /> No Record Found
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              No active or former officer matches this service number. If someone presented this number as a CJTS
              officer, treat the claim as unverified and report it through the Confidential Tip Line immediately.
            </p>
          </div>
        )}

        {result && result !== "NOT_FOUND" && (
          <div className={`mt-8 border-2 p-6 ${STATUS_STYLE[result.status] ?? "border-border bg-card"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 font-display text-lg font-black uppercase">
                {result.status === "ACTIVE" ? <ShieldCheck /> : <BadgeCheck />} Record Verified
              </div>
              <span className="border px-3 py-1 font-display text-xs font-bold uppercase tracking-widest">
                {result.status}
              </span>
            </div>
            <div className="mt-6 flex flex-wrap gap-6">
              <dl className="grid min-w-0 flex-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                <div><dt className="eyebrow">Full Name</dt><dd className="mt-1 font-bold">{result.full_name}</dd></div>
                <div><dt className="eyebrow">Rank</dt><dd className="mt-1 font-bold">{result.rank}</dd></div>
                <div><dt className="eyebrow">State Command</dt><dd className="mt-1 font-bold">{result.state_command}</dd></div>
                <div><dt className="eyebrow">LGA Unit</dt><dd className="mt-1 font-bold">{result.lga_unit}</dd></div>
                <div><dt className="eyebrow">Enlistment Date</dt><dd className="mt-1 font-mono">{result.enlistment_date}</dd></div>
                <div><dt className="eyebrow">Clearance ID</dt><dd className="mt-1 font-mono">{result.clearance_id}</dd></div>
              </dl>
              <div className="shrink-0 text-center">
                <div className="inline-block border border-border bg-card p-2">
                  <QRCodeSVG
                    value={qrUrl(result.service_number)}
                    size={112}
                    bgColor="#ffffff"
                    fgColor="#0b132b"
                    aria-label={`Verification QR code for ${result.service_number}`}
                  />
                </div>
                <div className="mt-2 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  <QrCode className="h-3.5 w-3.5" /> Scan to re-verify
                </div>
              </div>
            </div>
            {result.status !== "ACTIVE" && (
              <p className="mt-6 border-t border-current pt-4 text-sm font-bold">
                This officer is not on active duty. Do not accept instructions, levies, or identification from this person.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
