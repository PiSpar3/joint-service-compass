import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Crosshair, MapPin, Radar, RadioTower, RefreshCw, Satellite, Search, SignalHigh, SignalLow, SignalZero } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Route as AdminRoute } from "./admin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { seo } from "@/lib/seo";
import { STATE_NAMES } from "@/lib/ng";

const OfficerMap = lazy(() => import("@/components/admin/OfficerMap"));
type LiveMarker = import("@/components/admin/OfficerMap").LiveMarker;
type DutyPost = import("@/components/admin/OfficerMap").DutyPost;
type TrailPoint = import("@/components/admin/OfficerMap").TrailPoint;

export const Route = createFileRoute("/admin/tracking")({
  head: () => seo("Live Officer Tracking", "CJTS High Command — live positions and duty posts of field officers."),
  component: LiveTracking,
});

type LiveOfficer = Database["public"]["Functions"]["officer_live_locations"]["Returns"][number];

const FRESH_MS = 30 * 60 * 1000;

type Freshness = "live" | "stale" | "duty" | "offgrid";

const FRESHNESS_META: Record<Freshness, { label: string; dot: string; icon: typeof Satellite }> = {
  live: { label: "On GPS watch", dot: "bg-emerald-500", icon: SignalHigh },
  stale: { label: "Signal stale", dot: "bg-amber-500", icon: SignalLow },
  duty: { label: "At duty post", dot: "bg-sky-400", icon: MapPin },
  offgrid: { label: "No fix on record", dot: "bg-destructive", icon: SignalZero },
};

function freshnessOf(o: LiveOfficer): Freshness {
  if (o.last_lat != null && o.last_seen && Date.now() - new Date(o.last_seen).getTime() <= FRESH_MS) return "live";
  if (o.last_lat != null && o.last_seen) return "stale";
  if (o.duty_post_lat != null) return "duty";
  return "offgrid";
}

function positionOf(o: LiveOfficer): { lat: number; lng: number } | null {
  if (o.last_lat != null && o.last_lng != null) return { lat: o.last_lat, lng: o.last_lng };
  if (o.duty_post_lat != null && o.duty_post_lng != null) return { lat: o.duty_post_lat, lng: o.duty_post_lng };
  return null;
}

function LiveTracking() {
  const { staff } = AdminRoute.useRouteContext();
  const queryClient = useQueryClient();
  const isSuper = staff.roles.some((r) => r.role === "super_admin");
  const commanderState = staff.roles.find((r) => r.role === "state_commander")?.state ?? null;
  const canEdit = isSuper || !!commanderState;

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [freshFilter, setFreshFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [postTarget, setPostTarget] = useState<LiveOfficer | null>(null);
  const [postForm, setPostForm] = useState({ name: "", lat: "", lng: "" });
  const [pickMode, setPickMode] = useState(false);
  const [busy, setBusy] = useState(false);

  const { data: officers, isFetching } = useQuery({
    queryKey: ["officer-live"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("officer_live_locations");
      if (error) throw error;
      return data as LiveOfficer[];
    },
    refetchInterval: 20_000,
  });

  const { data: trail } = useQuery({
    queryKey: ["officer-trail", selectedId],
    enabled: !!selectedId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("officer_location_history", {
        _personnel_id: selectedId!,
        _hours: 24,
      });
      if (error) throw error;
      return data as Database["public"]["Functions"]["officer_location_history"]["Returns"];
    },
    refetchInterval: 20_000,
  });

  const roster = officers ?? [];
  const q = search.trim().toLowerCase();
  const filtered = roster.filter(
    (o) =>
      (!q ||
        o.service_number.toLowerCase().includes(q) ||
        o.full_name.toLowerCase().includes(q) ||
        o.lga_unit.toLowerCase().includes(q)) &&
      (stateFilter === "ALL" || o.state_command === stateFilter) &&
      (freshFilter === "ALL" || freshnessOf(o) === freshFilter),
  );

  const counts = useMemo(() => {
    const c: Record<Freshness, number> = { live: 0, stale: 0, duty: 0, offgrid: 0 };
    for (const o of roster) c[freshnessOf(o)] += 1;
    return c;
  }, [roster]);

  const markers: LiveMarker[] = filtered.flatMap((o) => {
    const pos = positionOf(o);
    if (!pos) return [];
    const f = freshnessOf(o);
    return [{
      id: o.personnel_id,
      lat: pos.lat,
      lng: pos.lng,
      title: `${o.full_name} — ${o.rank}`,
      sub:
        f === "live" || f === "stale"
          ? `${o.service_number} · ${o.state_command} · last fix ${new Date(o.last_seen!).toLocaleString()}`
          : `${o.service_number} · ${o.state_command} · duty post ${o.duty_post_name ?? ""}`,
      state: f,
    }];
  });

  const dutyPosts: DutyPost[] = filtered
    .filter((o) => o.duty_post_lat != null && o.duty_post_lng != null && o.last_lat == null)
    .map((o) => ({
      id: `${o.personnel_id}-post`,
      lat: o.duty_post_lat!,
      lng: o.duty_post_lng!,
      name: o.duty_post_name ?? "Duty post",
      officer: o.full_name,
    }));

  const trailPoints: TrailPoint[] = (trail ?? []).map((t) => ({
    lat: t.latitude,
    lng: t.longitude,
    source: t.source,
    recorded_at: t.recorded_at,
  }));

  const selected = roster.find((o) => o.personnel_id === selectedId) ?? null;

  async function saveDutyPost(e: React.FormEvent) {
    e.preventDefault();
    if (!postTarget) return;
    const lat = Number(postForm.lat);
    const lng = Number(postForm.lng);
    if (!postForm.name.trim() || Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast.error("Enter a post name and pick or type valid coordinates.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.rpc("set_officer_duty_post", {
      _personnel_id: postTarget.personnel_id,
      _name: postForm.name.trim(),
      _lat: lat,
      _lng: lng,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Duty post set for ${postTarget.full_name}.`);
    setPostTarget(null);
    setPickMode(false);
    void queryClient.invalidateQueries({ queryKey: ["officer-live"] });
    void queryClient.invalidateQueries({ queryKey: ["officer-trail"] });
  }

  function openPostDialog(o: LiveOfficer) {
    setPostTarget(o);
    setPostForm({
      name: o.duty_post_name ?? "",
      lat: o.duty_post_lat != null ? String(o.duty_post_lat) : "",
      lng: o.duty_post_lng != null ? String(o.duty_post_lng) : "",
    });
    setPickMode(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Operations Room</div>
          <h1 className="mt-1 text-2xl font-black uppercase">Live Officer Tracking</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {roster.length} officer(s) in scope · auto-refreshes every 20 seconds
            {isFetching && <RefreshCw className="ml-2 inline h-3.5 w-3.5 animate-spin" />}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {(["live", "stale", "duty", "offgrid"] as Freshness[]).map((f) => {
          const meta = FRESHNESS_META[f];
          const I = meta.icon;
          return (
            <div key={f} className="border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <I className="h-4 w-4" /> {meta.label}
              </div>
              <div className="mt-2 font-mono text-3xl font-bold">{counts[f]}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="w-60 pl-9" placeholder="Search officer, service no., LGA" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All state commands</SelectItem>
            {(commanderState ? [commanderState] : STATE_NAMES).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={freshFilter} onValueChange={setFreshFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All signal states</SelectItem>
            {(Object.keys(FRESHNESS_META) as Freshness[]).map((f) => (
              <SelectItem key={f} value={f}>{FRESHNESS_META[f].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {pickMode && (
            <div className="mb-2 flex items-center gap-2 border border-primary/50 bg-primary/10 px-3 py-2 text-xs font-bold uppercase tracking-widest text-primary">
              <Crosshair className="h-4 w-4" /> Tap the map to set the duty post coordinates
            </div>
          )}
          <ClientOnly fallback={<div className="flex h-[560px] items-center justify-center border border-border bg-card text-sm text-muted-foreground">Loading tactical map…</div>}>
            <Suspense fallback={<div className="h-[560px] animate-pulse border border-border bg-card" />}>
              <OfficerMap
                className="h-[560px] w-full border border-border"
                markers={markers}
                dutyPosts={dutyPosts}
                trail={trailPoints}
                selectedId={selectedId}
                onSelect={setSelectedId}
                pickMode={pickMode}
                onPick={(lat, lng) => setPostForm((f) => ({ ...f, lat: lat.toFixed(6), lng: lng.toFixed(6) }))}
              />
            </Suspense>
          </ClientOnly>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {(Object.keys(FRESHNESS_META) as Freshness[]).map((f) => (
              <span key={f} className="flex items-center gap-1.5">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${FRESHNESS_META[f].dot}`} /> {FRESHNESS_META[f].label}
              </span>
            ))}
            <span className="flex items-center gap-1.5"><span className="marker-post inline-block h-2 w-2" /> Duty post (no GPS fix)</span>
          </div>

          {selected && (
            <div className="mt-4 border border-primary/40 bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display text-sm font-black uppercase">{selected.full_name} — 24h movement trail</div>
                  <div className="text-xs text-muted-foreground">
                    {selected.service_number} · {selected.rank} · {selected.state_command} · {selected.lga_unit}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedId(null)}>Clear trail</Button>
              </div>
              <div className="mt-3 grid gap-1 text-xs">
                <span>
                  Latest fix:{" "}
                  {selected.last_seen
                    ? <span className="font-mono">{new Date(selected.last_seen).toLocaleString()} ({selected.last_source === "admin_manual" ? "duty post entry" : "GPS ping"})</span>
                    : <span className="text-destructive">no position ever reported</span>}
                </span>
                {selected.duty_post_name && (
                  <span>
                    Duty post: <span className="font-bold">{selected.duty_post_name}</span>
                    {selected.duty_post_updated_at && <span className="text-muted-foreground"> · set {new Date(selected.duty_post_updated_at).toLocaleString()}</span>}
                  </span>
                )}
                <span>Trail points in window: {(trail ?? []).length}</span>
              </div>
            </div>
          )}
        </div>

        <div className="max-h-[640px] overflow-y-auto border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border p-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <RadioTower className="h-4 w-4" /> Officer roster
          </div>
          {filtered.map((o) => {
            const f = freshnessOf(o);
            const meta = FRESHNESS_META[f];
            return (
              <div
                key={o.personnel_id}
                className={`cursor-pointer border-b border-border p-3 text-sm transition-colors hover:bg-accent ${selectedId === o.personnel_id ? "bg-accent" : ""}`}
                onClick={() => setSelectedId(o.personnel_id)}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot} ${f === "live" ? "animate-pulse" : ""}`} />
                    <span className="truncate font-bold">{o.full_name}</span>
                  </span>
                </div>
                <div className="mt-1 pl-4 text-xs text-muted-foreground">
                  {o.service_number} · {o.rank}
                  <br />
                  {o.state_command} · {o.lga_unit}
                  <br />
                  {f === "live" || f === "stale"
                    ? `Last fix ${new Date(o.last_seen!).toLocaleTimeString()}`
                    : f === "duty"
                      ? `Duty post: ${o.duty_post_name}`
                      : "No position on record"}
                </div>
                {canEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={(e) => { e.stopPropagation(); openPostDialog(o); }}
                  >
                    <MapPin /> {o.duty_post_lat != null ? "Edit duty post" : "Set duty post"}
                  </Button>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">No officers match this filter.</div>
          )}
        </div>
      </div>

      {/* Duty post dialog */}
      <Dialog open={!!postTarget} onOpenChange={(o) => { if (!o) { setPostTarget(null); setPickMode(false); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display uppercase">Duty Post — {postTarget?.full_name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveDutyPost} className="space-y-4">
            <div>
              <Label>Post name / location</Label>
              <Input
                className="mt-2"
                placeholder="e.g. Borno Sector 4 Checkpoint, Maiduguri"
                value={postForm.name}
                onChange={(e) => setPostForm((f) => ({ ...f, name: e.target.value }))}
                maxLength={200}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Latitude</Label>
                <Input className="mt-2 font-mono" value={postForm.lat} onChange={(e) => setPostForm((f) => ({ ...f, lat: e.target.value }))} placeholder="11.8311" required />
              </div>
              <div>
                <Label>Longitude</Label>
                <Input className="mt-2 font-mono" value={postForm.lng} onChange={(e) => setPostForm((f) => ({ ...f, lng: e.target.value }))} placeholder="13.1510" required />
              </div>
            </div>
            <Button type="button" variant={pickMode ? "hero" : "outline"} className="w-full" onClick={() => setPickMode((p) => !p)}>
              <Crosshair /> {pickMode ? "Picking on map…" : "Pick coordinates on the map"}
            </Button>
            <Button type="submit" variant="hero" className="w-full" disabled={busy}>Save Duty Post</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
