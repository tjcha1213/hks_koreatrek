"use client";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { MapPin, Maximize2, ArrowUpRight } from "lucide-react";
import {
  CITY_COLORS,
  type TrekLocation,
  filterLocations,
  locations,
  locationDates,
  mapsLink,
} from "@/content/locations";
const MapCanvas = dynamic(() => import("./trek-map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="map-loading" role="status">
      Loading interactive map…
    </div>
  ),
});
export function TrekMap() {
  const [city, setCity] = useState("All");
  const [day, setDay] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [selectionKey, setSelectionKey] = useState(0);
  const selectLocation = useCallback((id: string) => {
    setSelectedId(id);
    setSelectionKey((key) => key + 1);
  }, []);
  const cityStyle = (name: string) => {
    const palette = CITY_COLORS[name as TrekLocation["city"]];
    return palette
      ? ({
          "--city-color": palette.color,
          "--city-tint": palette.tint,
        } as CSSProperties)
      : undefined;
  };
  const visible = useMemo(() => filterLocations(city, day), [city, day]);
  const selected = locations.find((p) => p.id === selectedId);
  function reset() {
    setCity("All");
    setDay("All");
    setSelectedId(null);
    setResetKey((k) => k + 1);
  }
  return (
    <section id="map" className="section map-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">EXPLORE THE PLACES</span>
          <h2>See where we’re going.</h2>
        </div>
        <p>
          Choose a stop to zoom in, explore the area, and open it in Google
          Maps.
        </p>
      </div>
      <div className="map-controls">
        <div
          className="map-city-filters"
          role="group"
          aria-label="Filter map by city"
        >
          {["All", "Seoul area", "Paju", "Busan", "Gyeongju"].map((c) => (
            <button
              key={c}
              style={cityStyle(c)}
              data-city={c}
              aria-pressed={city === c}
              onClick={() => {
                setCity(c);
                setSelectedId(null);
              }}
            >
              {c !== "All" && (
                <span className="filter-city-dot" aria-hidden="true" />
              )}
              {c === "All" ? "All locations" : c}
            </button>
          ))}
        </div>
        <label>
          Day{" "}
          <select
            value={day}
            onChange={(e) => {
              setDay(e.target.value);
              setSelectedId(null);
            }}
          >
            <option value="All">All days</option>
            {Array.from({ length: 9 }, (_, i) => {
              const date = `2027-01-${String(i + 3).padStart(2, "0")}`;
              return (
                <option key={date} value={date}>
                  Jan {i + 3}
                </option>
              );
            })}
          </select>
        </label>
        <button className="map-reset" onClick={reset}>
          <Maximize2 size={15} /> Show all
        </button>
      </div>
      <div className="map-explorer">
        <div className="map-location-list">
          <div className="map-list-heading">
            <MapPin size={16} />
            <span aria-live="polite">
              {visible.length} planned{" "}
              {visible.length === 1 ? "location" : "locations"}
            </span>
          </div>
          {visible.length ? (
            visible.map((p) => (
              <div
                key={p.id}
                style={cityStyle(p.city)}
                className={`map-place ${selectedId === p.id ? "selected" : ""}`}
              >
                <button
                  aria-pressed={selectedId === p.id}
                  onClick={() => selectLocation(p.id)}
                >
                  <span
                    className={`city-dot city-${p.city.split(" ")[0].toLowerCase()}`}
                  />
                  <span>
                    <strong>{p.name}</strong>
                    <small>
                      {p.korean} · {locationDates(p)}
                    </small>
                    <span className="map-category">
                      {p.city} / {p.category}
                    </span>
                  </span>
                </button>
                <a
                  href={mapsLink(p)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${p.name} in Google Maps`}
                >
                  <ArrowUpRight size={16} />
                </a>
              </div>
            ))
          ) : (
            <div className="map-no-results">
              <p>
                No mapped stops for this selection. Some visits still need a
                confirmed venue.
              </p>
              <button className="button secondary" onClick={reset}>
                Show all locations
              </button>
            </div>
          )}
        </div>
        <MapCanvas
          places={visible}
          selectedId={selectedId}
          onSelect={selectLocation}
          selectionKey={selectionKey}
          resetKey={resetKey}
        />
      </div>
      <div
        className={`map-selected ${selected ? "has-selection" : ""}`}
        style={selected ? cityStyle(selected.city) : undefined}
        aria-live="polite"
      >
        {selected ? (
          <>
            <strong>{selected.name}</strong>
            <p>
              {selected.description} {selected.pinNote}
            </p>
            <a href={mapsLink(selected)} target="_blank" rel="noreferrer">
              Open this location in Google Maps <ArrowUpRight size={14} />
            </a>
          </>
        ) : (
          <p>
            Drag the map or use + / − to zoom. Select a marker or a location in
            the list for details.
          </p>
        )}
      </div>
      <p className="map-disclaimer">
        All visits shown are planned and subject to confirmation. Pins identify
        public places, not group meeting points. Venues that are not yet
        specified and private accommodation details are omitted.
      </p>
      <details className="map-sources">
        <summary>Location sources</summary>
        <p>
          Coordinates checked against the following place records. Visit dates
          follow the organizing team’s draft itinerary.
        </p>
        <ul>
          {locations.map((p) => (
            <li key={p.id}>
              <a href={p.source} target="_blank" rel="noreferrer">
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
