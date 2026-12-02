import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Eye, EyeOff, KeyRound, Pencil, Plus, Printer, RefreshCw, Search, Trash2, Users } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Route as AdminRoute } from "./admin";
import { writeAudit } from "@/lib/audit";
import { Emblem } from "@/components/site/Emblem";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { seo } from "@/lib/seo";
import { DUTY_STATUSES, RANKS, STATE_NAMES, STATES, UNIT_WINGS } from "@/lib/ng";

export const Route = createFileRoute("/admin/personnel")({
  head: () => seo("Personnel Registry", "CJTS High Command — personnel directory, duty status and service ID cards."),
  component: PersonnelRegistry,
});

type Person = Database["public"]["Tables"]["personnel"]["Row"];

type FormState = {
  service_number: string;
  full_name: string;
  rank: string;
  state_command: string;
  lga_unit: string;
  unit_wing: string;
  status: string;
  enlistment_date: string;
  nin_number: string;
  nin_verified: boolean;
  emergency_contact: string;
  guarantor: string;
};

const EMPTY_FORM: FormState = {
  service_number: "",
  full_name: "",
  rank: "Field Officer II",
  state_command: "FCT HQ",
  lga_unit: "AMAC",
  unit_wing: "Tactical Field",
  status: "ACTIVE",
  enlistment_date: "",
  nin_number: "",
  nin_verified: false,
  emergency_contact: "",
  guarantor: "",
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "border-primary bg-primary/10 text-primary",
  SUSPENDED: "border-destructive bg-destructive/10 text-destructive",
  DISCHARGED: "border-destructive bg-destructive/10 text-destructive",
  DECEASED: "border-muted-foreground bg-muted text-muted-foreground",
};

const qrUrl = (serviceNumber: string) =>
  `${window.location.origin}/verify?sn=${encodeURIComponent(serviceNumber)}`;

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

function PersonnelRegistry() {
  const { staff } = AdminRoute.useRouteContext();
  const queryClient = useQueryClient();
  const isSuper = staff.roles.some((r) => r.role === "super_admin");
  const commanderRole = staff.roles.find((r) => r.role === "state_commander");
  const canEdit = isSuper || !!commanderRole;
  const commanderState = commanderRole?.state ?? null;

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [wingFilter, setWingFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Person | "NEW" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [printTarget, setPrintTarget] = useState<Person | null>(null);
  const [passcodeTarget, setPasscodeTarget] = useState<Person | null>(null);
  const [showPasscode, setShowPasscode] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: personnel } = useQuery({
    queryKey: ["admin-personnel"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("personnel")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Person[];
    },
  });

  const list = personnel ?? [];
  const q = search.trim().toLowerCase();
  const filtered = list.filter(
    (p) =>
      (!q ||
        p.service_number.toLowerCase().includes(q) ||
        p.full_name.toLowerCase().includes(q) ||
        p.lga_unit.toLowerCase().includes(q) ||
        p.unit_wing.toLowerCase().includes(q)) &&
      (stateFilter === "ALL" || p.state_command === stateFilter) &&
      (wingFilter === "ALL" || p.unit_wing === wingFilter) &&
      (statusFilter === "ALL" || p.status === statusFilter),
  );
  const activeCount = list.filter((p) => p.status === "ACTIVE").length;

  function openNew() {
    setForm({
      ...EMPTY_FORM,
      service_number: `CJTS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      enlistment_date: new Date().toISOString().slice(0, 10),
      state_command: commanderState ?? "FCT HQ",
      lga_unit: (STATES[commanderState ?? "FCT HQ"] ?? ["AMAC"])[0] ?? "AMAC",
    });
    setEditing("NEW");
    setDialogOpen(true);
  }

  function openEdit(p: Person) {
    setForm({
      service_number: p.service_number,
      full_name: p.full_name,
      rank: p.rank,
      state_command: p.state_command,
      lga_unit: p.lga_unit,
      unit_wing: p.unit_wing,
      status: p.status,
      enlistment_date: p.enlistment_date,
      nin_number: p.nin_number ?? "",
      nin_verified: p.nin_verified,
      emergency_contact: p.emergency_contact ?? "",
      guarantor: p.guarantor ?? "",
    });
    setEditing(p);
    setDialogOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (editing === null) return;
    if (form.nin_number.trim() && !/^\d{11}$/.test(form.nin_number.trim())) {
      toast.error("NIN must be exactly 11 digits (or leave it blank).");
      return;
    }
    setBusy(true);
    const payload = {
      service_number: form.service_number.trim().toUpperCase(),
      full_name: form.full_name.trim(),
      rank: form.rank,
      state_command: form.state_command,
      lga_unit: form.lga_unit,
      unit_wing: form.unit_wing,
      status: form.status,
      enlistment_date: form.enlistment_date,
      nin_number: form.nin_number.trim() || null,
      nin_verified: form.nin_number.trim() ? form.nin_verified : false,
      emergency_contact: form.emergency_contact.trim() || null,
      guarantor: form.guarantor.trim() || null,
    };
    const { error } = editing === "NEW"
      ? await supabase.from("personnel").insert(payload)
      : await supabase.from("personnel").update(payload).eq("id", editing.id);
    setBusy(false);
    if (error) {
      toast.error(error.code === "23505" ? "That service number or NIN is already on record." : error.message);
      return;
    }
    toast.success(editing === "NEW" ? "Officer enlisted into the registry." : "Officer record updated.");
    await writeAudit(editing === "NEW" ? "PERSONNEL_CREATED" : "PERSONNEL_UPDATED", payload.service_number);
    queryClient.invalidateQueries({ queryKey: ["admin-personnel"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    setDialogOpen(false);
    setEditing(null);
  }

  async function patch(p: Person, fields: Partial<Person>, auditAction: string, message: string) {
    setBusy(true);
    const { error } = await supabase.from("personnel").update(fields).eq("id", p.id);
    setBusy(false);
    if (error) { toast.error("Update failed: " + error.message); return; }
    await writeAudit(auditAction, p.service_number);
    toast.success(message);
    queryClient.invalidateQueries({ queryKey: ["admin-personnel"] });
  }

  function promote(p: Person) {
    const idx = RANKS.indexOf(p.rank);
    if (idx < 0 || idx >= RANKS.length - 1) {
      toast.info("This officer already holds the highest rank on the list.");
      return;
    }
    const next = RANKS[idx + 1] ?? p.rank;
    void patch(p, { rank: next }, "PERSONNEL_PROMOTED", `${p.full_name} promoted to ${next}.`);
  }

  async function rotatePasscode(p: Person) {
    setBusy(true);
    const { data, error } = await supabase.rpc("rotate_officer_duty_passcode", { _personnel_id: p.id });
    setBusy(false);
    if (error || !data) {
      toast.error(error?.message || "Could not rotate duty check-in code.");
      return;
    }
    setPasscodeTarget({ ...p, duty_passcode: data });
    setShowPasscode(true);
    toast.success("New duty check-in code generated. Share it privately with the officer.");
    queryClient.invalidateQueries({ queryKey: ["admin-personnel"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  async function deleteOfficer(p: Person) {
    setBusy(true);
    const { error } = await supabase.from("personnel").delete().eq("id", p.id);
    setBusy(false);
    if (error) {
      toast.error("Delete failed: " + error.message);
      return;
    }
    await writeAudit("PERSONNEL_DELETED", p.service_number);
    toast.success(`${p.full_name} removed from the registry.`);
    setDeleteTarget(null);
    queryClient.invalidateQueries({ queryKey: ["admin-personnel"] });
    queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
  }

  const stateOptions = commanderState ? [commanderState] : STATE_NAMES;
  const setFormField = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Registry</div>
          <h1 className="mt-1 text-2xl font-black uppercase">Personnel Directory</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {list.length} officer(s) in your access scope · {activeCount} active.
            {!canEdit && " Desk officers have read-only access."}
          </p>
        </div>
        {canEdit && (
          <Button variant="hero" onClick={openNew}><Plus /> Enlist Officer</Button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="w-64 pl-9"
            placeholder="Search service number or name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All state commands</SelectItem>
            {(commanderState ? [commanderState] : STATE_NAMES).map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All duty statuses</SelectItem>
            {DUTY_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={wingFilter} onValueChange={setWingFilter}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All unit wings</SelectItem>
            {UNIT_WINGS.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full text-sm">
          <thead className="bg-card text-left text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="p-3">Service No.</th>
              <th className="p-3">Officer</th>
              <th className="p-3">Rank</th>
              <th className="p-3">Command</th>
              <th className="p-3">Wing</th>
              <th className="p-3">NIN</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-border align-top">
                <td className="p-3 font-mono text-xs">{p.service_number}</td>
                <td className="p-3">
                  <div className="font-bold">{p.full_name}</div>
                  <div className="text-xs text-muted-foreground">{p.lga_unit}</div>
                </td>
                <td className="p-3">{p.rank}</td>
                <td className="p-3">{p.state_command}</td>
                <td className="p-3">{p.unit_wing}</td>
                <td className="p-3">
                  {p.nin_verified
                    ? <span className="font-mono text-xs text-primary">verified</span>
                    : <span className="font-mono text-xs text-warning">{p.nin_number ? "unverified" : "missing"}</span>}
                </td>
                <td className="p-3">
                  {canEdit ? (
                    <Select value={p.status} onValueChange={(v) => patch(p, { status: v }, "DUTY_STATUS_CHANGED", `${p.full_name} → ${v}`)}>
                      <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>{DUTY_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  ) : (
                    <span className={`border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest ${STATUS_BADGE[p.status] ?? ""}`}>{p.status}</span>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1.5">
                    {canEdit && (
                      <>
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => promote(p)} title="Promote one rank">
                        <Users /> Promote
                      </Button>
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => openEdit(p)}>
                        <Pencil /> Edit
                      </Button>
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => { setPasscodeTarget(p); setShowPasscode(false); }}>
                        <KeyRound /> Check-In Code
                      </Button>
                      </>
                    )}
                    <Button variant="outline" size="sm" onClick={() => setPrintTarget(p)}>
                      <Printer /> Print ID
                    </Button>
                    {isSuper && (
                      <Button variant="destructive" size="sm" disabled={busy} onClick={() => setDeleteTarget(p)} title="Remove officer">
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr className="border-t border-border"><td colSpan={8} className="p-8 text-center text-muted-foreground">No officers match this search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display uppercase">{editing === "NEW" ? "Enlist Officer" : "Edit Officer Record"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service Number</Label>
              <Input className="mt-2 font-mono uppercase" value={form.service_number} onChange={(e) => setFormField("service_number", e.target.value)} maxLength={20} required disabled={editing !== "NEW" && !isSuper} />
            </div>
            <div>
              <Label>Full Name</Label>
              <Input className="mt-2" value={form.full_name} onChange={(e) => setFormField("full_name", e.target.value)} maxLength={250} required />
            </div>
            <div>
              <Label>Rank</Label>
              <Select value={form.rank} onValueChange={(v) => setFormField("rank", v)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{RANKS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Duty Status</Label>
              <Select value={form.status} onValueChange={(v) => setFormField("status", v)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{DUTY_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>State Command</Label>
              <Select
                value={form.state_command}
                onValueChange={(v) => { setFormField("state_command", v); setFormField("lga_unit", (STATES[v] ?? [])[0] ?? ""); }}
              >
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{stateOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>LGA Unit</Label>
              <Select value={form.lga_unit} onValueChange={(v) => setFormField("lga_unit", v)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{(STATES[form.state_command] ?? []).map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Unit Wing</Label>
              <Select value={form.unit_wing} onValueChange={(v) => setFormField("unit_wing", v)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{UNIT_WINGS.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Enlistment Date</Label>
              <Input type="date" className="mt-2" value={form.enlistment_date} onChange={(e) => setFormField("enlistment_date", e.target.value)} required />
            </div>
            <div>
              <Label>NIN (11 digits, optional)</Label>
              <Input className="mt-2 font-mono" value={form.nin_number} onChange={(e) => setFormField("nin_number", e.target.value.replace(/\D/g, ""))} maxLength={11} inputMode="numeric" />
              <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={form.nin_verified}
                  disabled={!form.nin_number.trim()}
                  onChange={(e) => setFormField("nin_verified", e.target.checked)}
                />
                Mark NIN as verified
              </label>
            </div>
            <div>
              <Label>Emergency Contact</Label>
              <Input className="mt-2" value={form.emergency_contact} onChange={(e) => setFormField("emergency_contact", e.target.value)} placeholder="Name · phone" maxLength={200} />
            </div>
            <div className="sm:col-span-2">
              <Label>Guarantor</Label>
              <Input className="mt-2" value={form.guarantor} onChange={(e) => setFormField("guarantor", e.target.value)} maxLength={200} />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" variant="hero" disabled={busy}>{editing === "NEW" ? "Enlist Officer" : "Save Changes"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Print ID dialog */}
      <Dialog open={!!printTarget} onOpenChange={(o) => { if (!o) setPrintTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display uppercase">Service ID Card</DialogTitle>
          </DialogHeader>
          {printTarget && (
            <div className="print-area">
              <div className="overflow-hidden rounded border-2 border-primary bg-navy">
                <div className="flex items-center gap-3 border-b border-primary/40 p-4">
                  <Emblem className="h-10 w-10" />
                  <div>
                    <div className="font-display text-sm font-black tracking-wider">CIVIL JOINT TASK SERVICE</div>
                    <div className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">Service Identification Card</div>
                  </div>
                </div>
                <div className="flex gap-4 p-4">
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center border border-border bg-card font-display text-2xl font-black">
                    {initials(printTarget.full_name)}
                  </div>
                  <dl className="min-w-0 flex-1 space-y-1.5 text-xs">
                    <div><dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Name</dt><dd className="font-bold">{printTarget.full_name}</dd></div>
                    <div><dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Rank</dt><dd>{printTarget.rank}</dd></div>
                    <div><dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Service No.</dt><dd className="font-mono">{printTarget.service_number}</dd></div>
                    <div><dt className="text-[9px] uppercase tracking-widest text-muted-foreground">State Command</dt><dd>{printTarget.state_command}</dd></div>
                    <div><dt className="text-[9px] uppercase tracking-widest text-muted-foreground">Clearance ID</dt><dd className="font-mono">{printTarget.clearance_id}</dd></div>
                  </dl>
                  <div className="self-center p-1.5">
                    <QRCodeSVG value={qrUrl(printTarget.service_number)} size={72} bgColor="#ffffff" fgColor="#0b132b" />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-primary/40 px-4 py-2 text-[9px] uppercase tracking-widest text-muted-foreground">
                  <span>Duty Status: <span className="font-bold text-foreground">{printTarget.status}</span></span>
                  <span>Verify at portal · Scan QR</span>
                </div>
                <div className="hazard-stripe h-1.5" />
              </div>
            </div>
          )}
          <Button variant="hero" className="w-full" onClick={() => window.print()}><Printer /> Print ID Card</Button>
        </DialogContent>
      </Dialog>

      {/* Duty Check-In Code dialog */}
      <Dialog open={!!passcodeTarget} onOpenChange={(o) => { if (!o) { setPasscodeTarget(null); setShowPasscode(false); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display uppercase">Duty Check-In Code</DialogTitle>
          </DialogHeader>
          {passcodeTarget && (
            <div className="space-y-4">
              <div className="text-sm">
                <div className="font-bold">{passcodeTarget.full_name}</div>
                <div className="font-mono text-xs text-muted-foreground">{passcodeTarget.service_number} · {passcodeTarget.state_command}</div>
              </div>
              <p className="text-xs text-muted-foreground">
                This private code authorizes GPS check-ins on the Officer Duty page. It is never shown on public verification lookups or printed on ID cards.
              </p>
              <div className="flex items-center justify-between gap-2 border border-primary/50 bg-card px-4 py-3">
                <span className="font-mono text-lg font-bold tracking-widest text-primary">
                  {showPasscode ? passcodeTarget.duty_passcode : "PIN-••••••••"}
                </span>
                <div className="flex gap-1.5">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowPasscode((s) => !s)} aria-label={showPasscode ? "Hide code" : "Reveal code"}>
                    {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      void navigator.clipboard.writeText(passcodeTarget.duty_passcode);
                      toast.success("Duty check-in code copied.");
                    }}
                    aria-label="Copy code"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Button type="button" variant="tactical" className="w-full" disabled={busy} onClick={() => rotatePasscode(passcodeTarget)}>
                <RefreshCw /> Rotate Check-In Code
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display uppercase text-destructive">Remove Officer Record</DialogTitle>
          </DialogHeader>
          {deleteTarget && (
            <div className="space-y-4 text-sm">
              <p className="text-muted-foreground">
                Permanently delete <strong className="text-foreground">{deleteTarget.full_name}</strong> ({deleteTarget.service_number}) and their location history? For discharged officers, change their duty status instead.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                <Button variant="destructive" disabled={busy} onClick={() => deleteOfficer(deleteTarget)}>Delete Permanently</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
