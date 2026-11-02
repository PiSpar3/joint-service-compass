import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type LiveMarker = {
  id: string;
  lat: number;
  lng: number;
  title: string;
  sub: string;
  state: "live" | "stale" | "duty" | "offgrid";
};

export type DutyPost = {
  id: string;
  lat: number;
  lng: number;
  name: string;
  officer: string;
};

export type TrailPoint = {
  lat: number;
  lng: number;
  source: string;
  recorded_at: string;
};

const NIGERIA_CENTER: L.LatLngExpression = [9.0765, 7.3986];

const DOT_COLOR: Record<LiveMarker["state"], string> = {
  live: "#22c55e",
  stale: "#f59e0b",
  duty: "#38bdf8",
  offgrid: "#e63946",
};

function dotIcon(state: LiveMarker["state"], label: string, selected: boolean) {
  const color = DOT_COLOR[state];
  return L.divIcon({
    className: "",
    html: `<span class="marker-dot ${state === "live" ? "marker-dot--live" : ""} ${selected ? "marker-dot--selected" : ""}" style="--dot:${color}" aria-label="${label}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

export default function OfficerMap({
  markers,
  dutyPosts,
  trail,
  selectedId,
  onSelect,
  pickMode,
  onPick,
  className,
}: {
  markers: LiveMarker[];
  dutyPosts: DutyPost[];
  trail: TrailPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  pickMode?: boolean;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const trailRef = useRef<L.LayerGroup | null>(null);
  const pickRef = useRef(onPick);
  const didFitRef = useRef(false);
  const lastTrailKeyRef = useRef("");

  pickRef.current = onPick;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: NIGERIA_CENTER,
      zoom: 6,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    trailRef.current = L.layerGroup().addTo(map);
    map.on("click", (e: L.LeafletMouseEvent) => {
      if (pickRef.current) pickRef.current(e.latlng.lat, e.latlng.lng);
    });
    mapRef.current = map;
  }, []);

  // Render duty posts + officer markers
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const post of dutyPosts) {
      L.marker([post.lat, post.lng], {
        icon: L.divIcon({
          className: "",
          html: `<span class="marker-post" title="${post.name}"></span>`,
          iconSize: [10, 10],
          iconAnchor: [5, 5],
        }),
      })
        .bindTooltip(`Duty post · ${post.name}`, { direction: "top" })
        .addTo(layer);
    }

    for (const m of markers) {
      const marker = L.marker([m.lat, m.lng], { icon: dotIcon(m.state, m.title, m.id === selectedId) });
      marker.bindPopup(
        `<strong>${m.title}</strong><br/><span style="font-size:11px;opacity:.75">${m.sub}</span>`,
      );
      marker.on("click", () => onSelect(m.id));
      marker.addTo(layer);
    }
  }, [markers, dutyPosts, selectedId, onSelect]);

  // Render the selected officer's movement trail
  useEffect(() => {
    const layer = trailRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    if (trail.length > 0) {
      const points = trail.map((t) => [t.lat, t.lng] as L.LatLngExpression);
      L.polyline(points, { color: "#ffb703", weight: 2, opacity: 0.7, dashArray: "6 6" }).addTo(layer);
      trail.forEach((t, i) => {
        const last = i === trail.length - 1;
        L.circleMarker([t.lat, t.lng], {
          radius: last ? 6 : 3.5,
          color: t.source === "admin_manual" ? "#38bdf8" : "#ffb703",
          weight: 1.5,
          fillColor: t.source === "admin_manual" ? "#38bdf8" : "#ffb703",
          fillOpacity: 0.85,
        })
          .bindTooltip(
            `${t.source === "admin_manual" ? "Duty post" : "GPS ping"} · ${new Date(t.recorded_at).toLocaleString()}`,
            { direction: "top" },
          )
          .addTo(layer);
      });
      const key = `${selectedId}:${trail.length}:${trail[trail.length - 1]?.recorded_at ?? ""}`;
      if (lastTrailKeyRef.current !== key) {
        lastTrailKeyRef.current = key;
        map.fitBounds(L.latLngBounds(points).pad(0.35), { maxZoom: 14 });
      }
    } else {
      lastTrailKeyRef.current = "";
    }
  }, [trail, selectedId]);

  // Fit the whole roster once, when data first arrives
  useEffect(() => {
    const map = mapRef.current;
    if (!map || didFitRef.current || markers.length === 0) return;
    didFitRef.current = true;
    map.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng] as L.LatLngTuple)).pad(0.3), { maxZoom: 11 });
  }, [markers]);

  useEffect(() => {
    if (pickMode && mapRef.current) {
      mapRef.current.getContainer().style.cursor = "crosshair";
    } else if (mapRef.current) {
      mapRef.current.getContainer().style.cursor = "";
    }
  }, [pickMode]);

  return <div ref={containerRef} className={className} aria-label="Officer live tracking map" />;
}
