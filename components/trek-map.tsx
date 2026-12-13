"use client";
import { useT } from "@/components/language-provider";
import dynamic from "next/dynamic";
import {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
  type CSSProperties,
} from "react";
import { MapPin, Maximize2, ArrowUpRight, Play } from "lucide-react";
import { dailyRoutes, routeFrame } from "@/content/routes";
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
  loading: function MapLoading() {
    const t = useT();
    return (
      <div className="map-loading" role="status">
        {t("Loading interactive map…")}
      </div>
    );
  },
});
export function TrekMap() {
  const t = useT();
  const [day, setDay] = useState("All");
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) setPlaying(false);
    };
    update();
    media.addEventListener("change", update);
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, []);
  const [playing, setPlaying] = useState(false),
    [progress, setProgress] = useState(0),
    [routeFocusKey, setRouteFocusKey] = useState(0);
  const progressRef = useRef(0);
  progressRef.current = progress;
  const route = useMemo(
    () => dailyRoutes.find((r) => r.date === day) ?? null,
    [day],
  );
  const frame = route ? routeFrame(route.points, progress) : null;
  function chooseDay(value: string) {
    setPlaying(false);
    setDay(value);
    setSelectedId(null);
    setProgress(0);
    progressRef.current = 0;
    setRouteFocusKey(0);
    setResetKey((key) => key + 1);
  }
  function chooseStop(index: number) {
    setPlaying(false);
    setSelectedId(null);
    setProgress(index);
    setRouteFocusKey((k) => k + 1);
  }
  useEffect(() => {
    if (!playing || !route) return;
    const started = performance.now(),
      initial = progressRef.current,
      end = Math.max(1, route.points.length - 1);
    const timer = setInterval(() => {
      const value = initial + (performance.now() - started) / 2400;
      setProgress(Math.min(value, end));
      if (value >= end) {
        clearInterval(timer);
        const next = dailyRoutes.findIndex((r) => r.date === route.date) + 1;
        if (next < dailyRoutes.length) {
          setDay(dailyRoutes[next].date);
          setProgress(0);
          progressRef.current = 0;
          setRouteFocusKey(0);
        } else {
          setPlaying(false);
        }
      }
    }, 50);
    return () => clearInterval(timer);
  }, [playing, route]);
  function playWholeTrek() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setSelectedId(null);
    setRouteFocusKey(0);
    setDay(dailyRoutes[0].date);
    setProgress(0);
    progressRef.current = 0;
    setResetKey((k) => k + 1);
    setPlaying(true);
  }
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [selectionKey, setSelectionKey] = useState(0);
  const selectLocation = useCallback((id: string) => {
    setPlaying(false);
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
  const visible = useMemo(() => filterLocations("All", day), [day]);
  const selected = locations.find((p) => p.id === selectedId);
  function reset() {
    setPlaying(false);
    setProgress(0);
    progressRef.current = 0;
    setRouteFocusKey(0);
    setDay("All");
    setSelectedId(null);
    setResetKey((k) => k + 1);
  }
  return (
    <section id="map" className="section map-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t("EXPLORE THE PLACES")}</span>
          <h2>{t("See where we’re going.")}</h2>
        </div>
        <p>
          {t(
            "Choose a stop to zoom in, explore the area, and open it in Google Maps.",
          )}
        </p>
      </div>
      <div className="route-controls">
        <div>
          <span className="eyebrow">{t("EXPLORE KOREA · DAILY ROUTES")}</span>
          <h3>
            {t(
              route
                ? `Jan ${Number(route.date.slice(-2))} · ${route.title}`
                : "Follow the trek, one day at a time",
            )}
          </h3>
        </div>
        <div className="route-actions">
          <button disabled={reducedMotion || playing} onClick={playWholeTrek}>
            <Play size={16} />
            {t(" Play whole trek")}
          </button>
          <button onClick={reset}>
            <Maximize2 size={16} />
            {t(" Back to all locations")}
          </button>
          <label className="map-day-filter">
            {t("Day")}
            <select
              value={day}
              onChange={(event) => chooseDay(event.target.value)}
            >
              <option value="All">{t("All days")}</option>
              {dailyRoutes.map((dayRoute) => (
                <option key={dayRoute.date} value={dayRoute.date}>
                  {t("Jan ")}
                  {t(Number(dayRoute.date.slice(-2)))}
                </option>
              ))}
            </select>
          </label>
        </div>
        {route && (
          <>
            <p className="route-status" aria-live="polite">
              {t(
                route.points.length === 1
                  ? "One mapped stop"
                  : `Stop ${(frame?.index ?? 0) + 1} of ${route.points.length}`,
              )}
              {t(" ")}
              {t("· ")}
              {t(route.points[frame?.index ?? 0].name)}
              {t(playing ? " · Playing whole trek" : "")}
            </p>
            <p className="route-note">{t(route.note)}</p>
          </>
        )}
        {reducedMotion && (
          <p className="route-note">
            {t(
              "Animation is off for your reduced-motion preference. Select a map marker or a location in the list to explore.",
            )}
          </p>
        )}
        <p className="route-disclaimer">
          {t(
            "Lines illustrate the order of visits and intercity travel, not driving directions. Numbered points show mapped stops; city and area references are labeled.",
          )}
        </p>
      </div>
      <div className="map-explorer">
        <div className="map-location-list">
          <div className="map-list-heading">
            <MapPin size={16} />
            <span aria-live="polite">
              {t(visible.length)}
              {t(" trek")}
              {t(" ")}
              {t(visible.length === 1 ? "location" : "locations")}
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
                    <strong>{t(p.name)}</strong>
                    <small>{t(locationDates(p))}</small>
                    <span className="map-category">
                      {t(p.city)}
                      {t(" / ")}
                      {t(p.category)}
                    </span>
                  </span>
                </button>
                <a
                  href={mapsLink(p)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t(`Open ${p.name} in Google Maps`)}
                >
                  <ArrowUpRight size={16} />
                </a>
              </div>
            ))
          ) : (
            <div className="map-no-results">
              <p>
                {t(
                  "No public destinations are mapped for this day. See the itinerary for the day’s details.",
                )}
              </p>
            </div>
          )}
        </div>
        <MapCanvas
          places={visible}
          selectedId={selectedId}
          onSelect={selectLocation}
          selectionKey={selectionKey}
          resetKey={resetKey}
          route={route}
          progress={progress}
          routeFocusKey={routeFocusKey}
          onRouteSelect={chooseStop}
          onOverview={() => {
            setSelectedId(null);
            setRouteFocusKey(0);
          }}
        />
      </div>
      <div
        className={`map-selected ${selected ? "has-selection" : ""}`}
        style={selected ? cityStyle(selected.city) : undefined}
        aria-live="polite"
      >
        {selected ? (
          <>
            <strong>{t(selected.name)}</strong>
            <p>
              {t(selected.description)} {t(selected.pinNote)}
            </p>
            <a href={mapsLink(selected)} target="_blank" rel="noreferrer">
              {t("Open this location in Google Maps ")}
              <ArrowUpRight size={14} />
            </a>
          </>
        ) : (
          <p>
            {t(
              "Drag the map or use + / − to zoom. Select a marker or a location in the list for details.",
            )}
          </p>
        )}
      </div>
      <p className="map-disclaimer">
        {t(
          "Pins identify public destinations. Follow the team’s meeting instructions for group departures and visits; accommodation details are shared directly with participants.",
        )}
      </p>
      <details className="map-sources">
        <summary>{t("Location sources")}</summary>
        <p>
          {t(
            "Explore the destination guides and place records behind this map.",
          )}
        </p>
        <ul>
          {locations.map((p) => (
            <li key={p.id}>
              <a href={p.source} target="_blank" rel="noreferrer">
                {t(p.name)}
              </a>
            </li>
          ))}
          {dailyRoutes
            .flatMap((r) => r.points)
            .filter(
              (p, i, all) =>
                p.source &&
                !p.locationId &&
                all.findIndex((other) => other.id === p.id) === i,
            )
            .map((p) => (
              <li key={p.id}>
                <a href={p.source} target="_blank" rel="noreferrer">
                  {t(p.name)}
                </a>
              </li>
            ))}
        </ul>
      </details>
    </section>
  );
}
