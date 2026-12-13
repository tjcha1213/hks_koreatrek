"use client";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import {
  locationDates,
  mapsLink,
  type TrekLocation,
} from "@/content/locations";
export default function TrekMapCanvas({
  places,
  selectedId,
  onSelect,
  resetKey,
}: {
  places: TrekLocation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetKey: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const select = useRef(onSelect);
  const [tileError, setTileError] = useState(false);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  useEffect(() => {
    if (!container.current) return;
    const instance = L.map(container.current, {
      scrollWheelZoom: false,
    }).setView([36.5, 127.8], 7);
    map.current = instance;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
      .on("tileerror", () => setTileError(true))
      .on("tileload", () => setTileError(false))
      .addTo(instance);
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      instance.remove();
      map.current = null;
      markers.current.clear();
    };
  }, []);
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    markers.current.forEach((m) => m.remove());
    markers.current.clear();
    const colors: Record<string, string> = {
      "Seoul area": "#a13c38",
      Paju: "#87672f",
      Busan: "#276b82",
      Gyeongju: "#3b7151",
    };
    places.forEach((p) => {
      const icon = L.divIcon({
        className: "trek-marker",
        html: `<span style="background:${colors[p.city]}"></span>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -14],
      });
      const marker = L.marker(p.coordinates, {
        icon,
        title: p.name,
        alt: p.name,
        keyboard: true,
      }).addTo(instance);
      const popup = document.createElement("div");
      popup.className = "map-popup";
      const title = document.createElement("strong");
      title.textContent = p.name;
      const meta = document.createElement("small");
      meta.textContent = `${p.city} · ${locationDates(p)} · Planned`;
      const description = document.createElement("p");
      description.textContent = p.pinNote || p.description;
      const link = document.createElement("a");
      link.href = mapsLink(p);
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = "Open in Google Maps ↗";
      popup.append(title, meta, description, link);
      marker.bindPopup(popup, { maxWidth: 280 });
      marker.on("click", () => select.current(p.id));
      marker.on("popupopen", () => select.current(p.id));
      markers.current.set(p.id, marker);
    });
    if (places.length)
      instance.fitBounds(L.latLngBounds(places.map((p) => p.coordinates)), {
        padding: [42, 42],
        maxZoom: places.length === 1 ? 14 : 12,
        animate: false,
      });
    else instance.closePopup();
  }, [places, resetKey]);
  useEffect(() => {
    const instance = map.current,
      marker = selectedId ? markers.current.get(selectedId) : null;
    if (!instance || !marker) return;
    instance.setView(marker.getLatLng(), 14, {
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    marker.openPopup();
  }, [selectedId, places]);
  return (
    <div className="map-canvas-wrap">
      <div
        ref={container}
        className="trek-map-canvas"
        role="region"
        aria-label="Interactive map of planned Korea Trek locations"
      />
      {tileError && (
        <div className="map-error" role="status">
          Map tiles could not load. The location list and Google Maps links are
          still available.
        </div>
      )}
    </div>
  );
}
