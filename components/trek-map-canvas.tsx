"use client";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import {
  CITY_COLORS,
  locationDates,
  mapsLink,
  type TrekLocation,
} from "@/content/locations";
export default function TrekMapCanvas({
  places,
  selectedId,
  onSelect,
  resetKey,
  selectionKey,
}: {
  places: TrekLocation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetKey: number;
  selectionKey: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const select = useRef(onSelect);
  const selected = useRef(selectedId);
  useEffect(() => {
    selected.current = selectedId;
  }, [selectedId]);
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
    const observer = new ResizeObserver(() => {
      instance.invalidateSize({ pan: false });
      const marker = selected.current
        ? markers.current.get(selected.current)
        : null;
      if (marker)
        instance.setView(marker.getLatLng(), instance.getZoom(), {
          animate: false,
        });
    });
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
    places.forEach((p) => {
      const icon = L.divIcon({
        className: "trek-marker",
        html: `<span style="--pin-color:${CITY_COLORS[p.city].color}"></span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -19],
      });
      const marker = L.marker(p.coordinates, {
        icon,
        title: p.name,
        alt: p.name,
        keyboard: true,
        autoPanOnFocus: false,
      }).addTo(instance);
      const popup = document.createElement("div");
      popup.className = "map-popup";
      const title = document.createElement("strong");
      title.textContent = p.name;
      const meta = document.createElement("small");
      meta.textContent = `${p.city} · ${locationDates(p)} · Planned`;
      const link = document.createElement("a");
      link.href = mapsLink(p);
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = "Open in Google Maps ↗";
      // Keep the popup compact, with full descriptions in the detail panel.
      popup.append(title, meta, link);
      marker.bindPopup(popup, {
        maxWidth: 250,
        autoPan: false,
        keepInView: false,
      });
      marker.on("click", () => select.current(p.id));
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
    const instance = map.current;
    markers.current.forEach((marker, id) => {
      marker.getElement()?.classList.toggle("is-selected", id === selectedId);
      marker
        .getElement()
        ?.classList.toggle("is-muted", !!selectedId && id !== selectedId);
      marker.setZIndexOffset(id === selectedId ? 1000 : 0);
    });
    const marker = selectedId ? markers.current.get(selectedId) : null;
    if (!instance || !marker) return;
    // Popup auto-pan must stay off: it otherwise shifts the selected pin away
    // from the center on smaller maps. Repeated selection also recenters it.
    instance.stop();
    instance.setView(marker.getLatLng(), 14, { animate: false });
    marker.openPopup();
  }, [selectedId, selectionKey, places]);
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
