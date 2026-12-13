"use client";
import { useT } from "@/components/language-provider";
import L from "leaflet";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import {
  BASEMAP_ROOT,
  MAP_ATTRIBUTION,
  englishMapStyle,
} from "@/lib/english-map";
setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
);
import { routeFrame, type DayRoute } from "@/content/routes";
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
  route,
  progress,
  routeFocusKey,
  onRouteSelect,
  onOverview,
}: {
  places: TrekLocation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  resetKey: number;
  selectionKey: number;
  route: DayRoute | null;
  progress: number;
  routeFocusKey: number;
  onRouteSelect: (index: number) => void;
  onOverview: () => void;
}) {
  const t = useT();
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const select = useRef(onSelect);
  const selected = useRef(selectedId);
  const overview = useRef({ places, route, onOverview });
  overview.current = { places, route, onOverview };
  const routeLayer = useRef<L.LayerGroup | null>(null);
  const routeLine = useRef<L.Polyline | null>(null);
  const routeMarkers = useRef<L.Marker[]>([]);
  const routeCursor = useRef<L.CircleMarker | null>(null);
  const routeSelect = useRef(onRouteSelect);
  routeSelect.current = onRouteSelect;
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
      minZoom: 2,
      maxZoom: 19,
    }).setView([36.5, 127.8], 7);
    map.current = instance;
    const zoomButtons = instance.zoomControl.getContainer();
    const home = L.DomUtil.create("button", "leaflet-control-zoom-home");
    home.type = "button";
    home.title = t("Reset map to overview");
    home.setAttribute("aria-label", t("Reset map to overview"));
    home.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z"/></svg>';
    zoomButtons?.insertBefore(
      home,
      zoomButtons.querySelector(".leaflet-control-zoom-out"),
    );
    L.DomEvent.disableClickPropagation(home);
    L.DomEvent.on(home, "click", () => {
      const current = overview.current;
      const coordinates =
        current.route?.points.map((p) => p.coordinates) ??
        current.places.map((p) => p.coordinates);
      instance.stop();
      instance.closePopup();
      selected.current = null;
      current.onOverview();
      if (coordinates.length)
        instance.fitBounds(L.latLngBounds(coordinates), {
          padding: current.route ? [60, 60] : [42, 42],
          maxZoom: coordinates.length === 1 ? 14 : current.route ? 13 : 12,
          animate: false,
        });
      else instance.setView([36.5, 127.8], 7, { animate: false });
    });
    const abort = new AbortController();
    let vectorLayer: L.MaplibreGL | null = null;
    let fallbackAdded = false;
    const showFallback = () => {
      if (abort.signal.aborted || fallbackAdded) return;
      fallbackAdded = true;
      // The English raster fallback also supports phones without WebGL.
      for (const name of [
        "World_Light_Gray_Base",
        "World_Light_Gray_Reference",
      ]) {
        L.tileLayer(
          `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${name}/MapServer/tile/{z}/{y}/{x}`,
          {
            maxNativeZoom: 16,
            maxZoom: 19,
            attribution: MAP_ATTRIBUTION,
          },
        )
          .on("tileerror", () => setTileError(true))
          .on("tileload", () => setTileError(false))
          .addTo(instance);
      }
    };
    fetch(`${BASEMAP_ROOT}/resources/styles/root.json`, {
      signal: abort.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Basemap unavailable");
        return response.json();
      })
      .then((style) => {
        if (abort.signal.aborted) return;
        vectorLayer = maplibreGL({
          style: englishMapStyle(style),
          attributionControl: { customAttribution: MAP_ATTRIBUTION },
        });
        vectorLayer.addTo(instance);
        vectorLayer.getMaplibreMap().on("error", showFallback);
      })
      .catch(showFallback);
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
      abort.abort();
      observer.disconnect();
      L.DomEvent.off(home);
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
        title: t(p.name),
        alt: t(p.name),
        keyboard: true,
        autoPanOnFocus: false,
      }).addTo(instance);
      const popup = document.createElement("div");
      popup.className = "map-popup";
      const title = document.createElement("strong");
      title.textContent = t(p.name);
      const meta = document.createElement("small");
      meta.textContent = `${t(p.city)} · ${t(locationDates(p))}`;
      const link = document.createElement("a");
      link.href = mapsLink(p);
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = t("Open in Google Maps ↗");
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
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    routeLayer.current?.remove();
    routeLayer.current = null;
    routeMarkers.current = [];
    routeLine.current = null;
    routeCursor.current = null;
    if (!route?.points.length) return;
    instance.closePopup();
    const layer = L.layerGroup().addTo(instance);
    routeLayer.current = layer;
    const coordinates = route.points.map((p) => p.coordinates);
    L.polyline(coordinates, {
      color: "#243e32",
      weight: 4,
      opacity: 0.28,
      dashArray: "7 9",
      interactive: false,
    }).addTo(layer);
    routeLine.current = L.polyline([], {
      color: "#a13c38",
      weight: 5,
      opacity: 0.95,
      interactive: false,
    }).addTo(layer);
    route.points.forEach((point, index) => {
      const icon = L.divIcon({
        className: "route-stop-marker",
        html: `<span style="--route-city:${CITY_COLORS[point.city].color}">${index + 1}</span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      const marker = L.marker(point.coordinates, {
        icon,
        title: `${index + 1}. ${t(point.name)}`,
        alt: t(point.name),
        zIndexOffset: 1500,
        autoPanOnFocus: false,
      }).addTo(layer);
      const label = document.createElement("span");
      label.textContent = t(point.name);
      marker.bindTooltip(label, {
        direction: "top",
        offset: [0, -16],
        permanent: false,
        className: "route-stop-label",
      });
      marker.on("click", () => routeSelect.current(index));
      routeMarkers.current.push(marker);
    });
    routeCursor.current = L.circleMarker(coordinates[0], {
      radius: 8,
      color: "#fff",
      weight: 3,
      fillColor: "#a13c38",
      fillOpacity: 1,
      interactive: false,
    }).addTo(layer);
    instance.fitBounds(L.latLngBounds(coordinates), {
      padding: [60, 60],
      maxZoom: coordinates.length === 1 ? 14 : 13,
      animate: false,
    });
    return () => {
      layer.remove();
    };
  }, [route, resetKey]);
  useEffect(() => {
    if (!route) return;
    const frame = routeFrame(route.points, progress);
    routeLine.current?.setLatLngs(frame.path);
    routeMarkers.current.forEach((marker, index) => {
      if (index === frame.index) {
        if (!marker.isTooltipOpen()) marker.openTooltip();
      } else marker.closeTooltip();
    });
    if (frame.cursor) routeCursor.current?.setLatLng(frame.cursor);
  }, [route, progress, resetKey]);
  useEffect(() => {
    if (!route || !routeFocusKey || !map.current) return;
    const point =
      route.points[Math.min(route.points.length - 1, Math.floor(progress))];
    if (point) {
      map.current.closePopup();
      map.current.setView(point.coordinates, 14, { animate: false });
    }
  }, [routeFocusKey]);
  return (
    <div className="map-canvas-wrap">
      <div
        ref={container}
        className="trek-map-canvas"
        role="region"
        aria-label={t("Interactive map of Korea Trek destinations")}
      />
      {tileError && (
        <div className="map-error" role="status">
          {t(
            "Map tiles could not load. The location list and Google Maps links are still available.",
          )}
        </div>
      )}
    </div>
  );
}
