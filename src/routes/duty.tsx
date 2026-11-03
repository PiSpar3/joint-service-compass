import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, CircleAlert, Radar, Satellite, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";
import { Emblem } from "@/components/site/Emblem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/duty")({
  head: () => seo("Officer Duty Check-In", "CJTS field officers sign in here to broadcast their position to High Command while on duty."),
  component: DutyCheckIn,
});

type WatchOfficer = { service_number: string; full_name: string; rank: string; state_command: string; lga_unit: string };

type Ping = { at: Date; accuracy: number | null; lat: number; lng: number };

function DutyCheckIn() {
  const [serviceNumber, setServiceNumber] = useState("");
  const [clearanceId, setClearanceId] = useState("");
  const [busy, setBusy] = useState(false);
  const [officer, setOfficer] = useState<WatchOfficer | null>(null);
  const [watching, setWatching] = useState(false);
  const [pings, setPings] = useState<Ping[]>([]);
  const [geoError, setGeoError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastSentRef = useRef(0);
  const officerRef = useRef<WatchOfficer | null>(null);

  async function sendPing(position: GeolocationPosition, sn: string, cid: string) {
    const { error } = await supabase.rpc("report_officer_location", {
      _service_number: sn,
      _clearance_id: cid,
      _lat: position.coords.latitude,
      _lng: position.coords.longitude,
      _accuracy_m: position.coords.accuracy ?? null,
    });
    if (error) {
      setGeoError(error.message);
      toast.error(error.message);
      return false;
    }
    setPings((p) => [
      { at: new Date(), accuracy: position.coords.accuracy ?? null, lat: position.coords.latitude, lng: position.coords.longitude },
      ...p.slice(0, 49),
    ]);
    return true;
  }

  async function beginWatch(e: React.FormEvent) {
    e.preventDefault();
    const sn = serviceNumber.trim().toUpperCase();
    const cid = clearanceId.trim().toUpperCase();
    if (!sn || !cid) {
      toast.error("Enter both your service number and clearance ID.");
      return;
    }
    if (!("geolocation" in navigator)) {
      toast.error("This device does not support location sharing.");
      return;
    }
    setBusy(true);
    const { data: rows, error: vErr } = await supabase.rpc("verify_personnel", { _service_number: sn });
    setBusy(false);
    if (vErr || !rows || rows.length === 0) {
      toast.error("Service number not recognised.");
      return;
    }
    const record = rows?.[0];
    if (!record) {
      toast.error("Service number not recognised.");
      return;
    }
    if (record.clearance_id.toUpperCase() !== cid) {
      toast.error("Clearance ID does not match this service number.");
      return;
    }
    if (record.status === "DISCHARGED" || record.status === "DECEASED") {
      toast.error("This service record is closed; duty check-in is disabled.");
      return;
    }
    const me: WatchOfficer = {
      service_number: record.service_number,
      full_name: record.full_name,
      rank: record.rank,
      state_command: record.state_command,
      lga_unit: record.lga_unit,
    };

    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const ok = await sendPing(pos, sn, cid);
        setBusy(false);
        if (!ok) return;
        officerRef.current = me;
        setOfficer(me);
        setWatching(true);
        setGeoError(null);
        toast.success("Duty watch started — High Command can now see your position.");
        lastSentRef.current = Date.now();
        watchIdRef.current = navigator.geolocation.watchPosition(
          (p2) => {
            if (Date.now() - lastSentRef.current < 55_000) return;
            lastSentRef.current = Date.now();
            void sendPing(p2, sn, cid);
          },
          (err) => setGeoError(err.message || "Location signal lost."),
          { enableHighAccuracy: true, maximumAge: 15_000, timeout: 30_000 },
        );
      },
      (err) => {
        setBusy(false);
        setGeoError(err.message || "Location permission was denied.");
        toast.error("Location permission is required for duty check-in.");
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 30_000 },
    );
  }

  function endWatch() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setWatching(false);
    toast.info("Duty watch ended. High Command will show your last reported position.");
  }

  const latest = pings[0];

  return (
    <div className="grid-bg min-h-[80vh] py-12">
      <div className="mx-auto max-w-md px-4">
        <div className="flex items-center gap-3">
          <Emblem className="h-12 w-10" />
          <div>
            <div className="eyebrow">Field Operations</div>
            <h1 className="font-display text-xl font-black uppercase">Officer Duty Check-In</h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Sign in with your service number and clearance ID to broadcast your position to your state command.
          Your device must keep this page open while on duty.
        </p>

        {!watching ? (
          <form onSubmit={beginWatch} className="mt-8 space-y-4 border border-border bg-card p-6">
            <div>
              <Label>Service Number</Label>
              <Input
                className="mt-2 font-mono uppercase"
                placeholder="CJTS-2026-0001"
                value={serviceNumber}
                onChange={(e) => setServiceNumber(e.target.value)}
                maxLength={20}
                required
              />
            </div>
            <div>
              <Label>Clearance ID</Label>
              <Input
                className="mt-2 font-mono uppercase"
                placeholder="CLR-XXXXXXXX"
                value={clearanceId}
                onChange={(e) => setClearanceId(e.target.value)}
                maxLength={20}
                required
              />
              <p className="mt-2 text-xs text-muted-foreground">Printed on your service ID card.</p>
            </div>
            <Button type="submit" variant="hero" className="w-full" disabled={busy}>
              <Radar /> {busy ? "Locating…" : "Begin Duty Watch"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Your browser will ask for location permission. Position updates are sent automatically about once a minute.
            </p>
          </form>
        ) : (
          <div className="mt-8 space-y-4">
            <div className="border-2 border-primary bg-card p-6 text-center">
              <div className="flex items-center justify-center gap-2 font-display text-lg font-black uppercase text-primary">
                <Satellite className="h-5 w-5 animate-pulse" /> On Watch
              </div>
              <div className="mt-3 font-bold">{officer?.full_name}</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">
                {officer?.rank} · {officer?.state_command} · {officer?.lga_unit}
              </div>
              <div className="mt-4 font-mono text-4xl font-bold">{pings.length}</div>
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Positions reported</div>
              {latest && (
                <div className="mt-4 text-xs text-muted-foreground">
                  Last report {latest.at.toLocaleTimeString()} · ±{Math.round(latest.accuracy ?? 0)} m accuracy
                  <br />
                  <span className="font-mono">{latest.lat.toFixed(5)}, {latest.lng.toFixed(5)}</span>
                </div>
              )}
            </div>
            {geoError && (
              <div className="flex items-start gap-2 border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {geoError}
              </div>
            )}
            <div className="flex items-start gap-2 border border-border bg-card p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Only your duty position is shared — no other device data leaves this page.
            </div>
            <Button variant="outline" className="w-full" onClick={endWatch}>
              <XCircle /> End Duty Watch
            </Button>
          </div>
        )}

        {!watching && pings.length > 0 && (
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Last session reported {pings.length} position(s).
          </div>
        )}
      </div>
    </div>
  );
}
