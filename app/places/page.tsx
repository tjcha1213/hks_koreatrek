"use client";
import { useT } from "@/components/language-provider";
import { CardPhoto } from "@/components/card-photo";
import { locationPhotos } from "@/content/photo-mapping";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { TrekMap } from "@/components/trek-map";
import { locations, locationDates, mapsLink } from "@/content/locations";
export default function PlacesPage() {
  const t = useT();
  return (
    <ExploreLayout section="places">
      <div className="guide-notice">
        {t(
          "Follow the journey from royal Seoul to the border landscapes of Paju, then south to Busan’s waterfront and the historic temples of Gyeongju. Open a map pin to explore each stop.",
        )}
      </div>
      <TrekMap />
      <section id="destinations" className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("A CLOSER LOOK AT EACH STOP")}</span>
            <h2>{t("From Seoul to the southern coast.")}</h2>
          </div>
          <Link className="guide-text-link" href="/#itinerary">
            {t("Full day-by-day itinerary ")}
            <ArrowUpRight size={15} />
          </Link>
        </div>
        {["Seoul area", "Paju", "Busan", "Gyeongju"].map((city) => (
          <section className="place-region" key={city}>
            <h3>
              <MapPin size={20} />
              {t(city)}
            </h3>
            <div className="guide-card-grid">
              {locations
                .filter((p) => p.city === city)
                .map((p) => (
                  <article className="guide-card" key={p.id}>
                    <CardPhoto photo={locationPhotos[p.id]} />
                    <div className="guide-card-meta">
                      <span>{t(p.category)}</span>
                      <span>{t(locationDates(p))}</span>
                    </div>
                    <h3>{t(p.name)}</h3>
                    <p className="guide-affiliation" lang="ko">
                      {t(p.korean)}
                    </p>
                    <p>{t(p.description)}</p>
                    {p.pinNote && (
                      <p className="guide-location-note">{t(p.pinNote)}</p>
                    )}
                    <a
                      className="guide-text-link"
                      href={mapsLink(p)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("Open in Google Maps ")}
                      <ArrowUpRight size={15} />
                    </a>
                    <a
                      className="guide-text-link"
                      href={p.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("Destination website ")}
                      <ArrowUpRight size={15} />
                    </a>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </section>
    </ExploreLayout>
  );
}
