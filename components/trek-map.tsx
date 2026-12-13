"use client";
import dynamic from "next/dynamic";
import {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
  type CSSProperties,
} from "react";
import {
  MapPin,
  Maximize2,
  ArrowUpRight,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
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
  loading: () => (
    <div className="map-loading" role="status">
      Loading interactive map…
    </div>
  ),
});
export function TrekMap() {
  const [city, setCity] = useState("All");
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
    [wholeTrek, setWholeTrek] = useState(false),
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
    setWholeTrek(false);
    setDay(value);
    setCity("All");
    setSelectedId(null);
    setProgress(0);
    progressRef.current = 0;
    setRouteFocusKey(0);
  }
  function chooseStop(index: number) {
    setPlaying(false);
    setWholeTrek(false);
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
        if (wholeTrek && next < dailyRoutes.length) {
          setDay(dailyRoutes[next].date);
          setProgress(0);
          progressRef.current = 0;
          setRouteFocusKey(0);
        } else {
          setPlaying(false);
          setWholeTrek(false);
        }
      }
    }, 50);
    return () => clearInterval(timer);
  }, [playing, route, wholeTrek]);
  function play(tour = false) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (day === "All") chooseDay(dailyRoutes[0].date);
      return;
    }
    setCity("All");
    setSelectedId(null);
    setWholeTrek(tour);
    setRouteFocusKey(0);
    if (day === "All" || tour) {
      setDay(dailyRoutes[0].date);
      setProgress(0);
      progressRef.current = 0;
    } else if (route && progress >= Math.max(1, route.points.length - 1)) {
      setProgress(0);
      progressRef.current = 0;
      setResetKey((k) => k + 1);
    }
    setResetKey((k) => k + 1);
    setPlaying(true);
  }
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [selectionKey, setSelectionKey] = useState(0);
  const selectLocation = useCallback((id: string) => {
    setPlaying(false);
    setWholeTrek(false);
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
    setPlaying(false);
    setWholeTrek(false);
    setProgress(0);
    setRouteFocusKey(0);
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
                setPlaying(false);
                setWholeTrek(false);
                setDay("All");
                setProgress(0);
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
              chooseDay(e.target.value);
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
      <div className="route-controls">
        <div>
          <span className="eyebrow">EXPLORE KOREA · DAILY ROUTES</span>
          <h3>
            {route
              ? `Jan ${Number(route.date.slice(-2))} · ${route.title}`
              : "Follow the trek, one day at a time"}
          </h3>
        </div>
        <div className="route-actions">
          <button
            disabled={reducedMotion}
            onClick={() => (playing ? setPlaying(false) : play())}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
            {playing ? "Pause" : "Play day"}
          </button>
          <button disabled={reducedMotion} onClick={() => play(true)}>
            <Play size={16} /> Play whole trek
          </button>
          <button
            aria-label="Restart this day’s route"
            onClick={() => {
              setPlaying(false);
              setWholeTrek(false);
              setProgress(0);
              setRouteFocusKey(0);
              setSelectedId(null);
              setResetKey((k) => k + 1);
            }}
          >
            <RotateCcw size={16} /> Restart
          </button>
        </div>
        {route && (
          <>
            <div className="route-day-nav">
              <button
                disabled={route.date === dailyRoutes[0].date}
                onClick={() =>
                  chooseDay(dailyRoutes[dailyRoutes.indexOf(route) - 1].date)
                }
              >
                <ChevronLeft size={16} /> Previous day
              </button>
              <span>
                {dailyRoutes.indexOf(route) + 1} / {dailyRoutes.length}
              </span>
              <button
                disabled={route.date === dailyRoutes.at(-1)!.date}
                onClick={() =>
                  chooseDay(dailyRoutes[dailyRoutes.indexOf(route) + 1].date)
                }
              >
                Next day <ChevronRight size={16} />
              </button>
            </div>
            <ol className="route-stops">
              {route.points.map((point, index) => (
                <li key={point.id}>
                  <button
                    aria-current={frame?.index === index ? "step" : undefined}
                    onClick={() => chooseStop(index)}
                  >
                    <span>{index + 1}</span>
                    {point.name}
                  </button>
                </li>
              ))}
            </ol>
            <p className="route-status" aria-live="polite">
              {route.points.length === 1
                ? "One mapped stop"
                : `Stop ${(frame?.index ?? 0) + 1} of ${route.points.length}`}{" "}
              · {route.points[frame?.index ?? 0].name}
              {wholeTrek ? " · Playing whole trek" : ""}
            </p>
            <p className="route-note">{route.note}</p>
          </>
        )}
        {reducedMotion && (
          <p className="route-note">
            Animation is off for your reduced-motion preference. Navigate with
            the day selector and numbered stop buttons.
          </p>
        )}
        <p className="route-disclaimer">
          Lines illustrate the order of visits and intercity travel, not driving
          directions. Numbered points show mapped stops; city and area
          references are labeled. Prefer less motion? Use the day and stop
          buttons.
        </p>
      </div>
      <div className="map-explorer">
        <div className="map-location-list">
          <div className="map-list-heading">
            <MapPin size={16} />
            <span aria-live="polite">
              {visible.length} trek{" "}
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
                    <small>{locationDates(p)}</small>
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
                No mapped stops for this selection. Choose another day or city,
                or view the full itinerary.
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
        Pins identify public destinations. Follow the team’s meeting
        instructions for group departures and visits; accommodation details are
        shared directly with participants.
      </p>
      <details className="map-sources">
        <summary>Location sources</summary>
        <p>Explore the destination guides and place records behind this map.</p>
        <ul>
          {locations.map((p) => (
            <li key={p.id}>
              <a href={p.source} target="_blank" rel="noreferrer">
                {p.name}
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
                  {p.name}
                </a>
              </li>
            ))}
        </ul>
      </details>
    </section>
  );
}
