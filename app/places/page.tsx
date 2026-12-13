import { CardPhoto } from "@/components/card-photo";
import { locationPhotos } from "@/content/photo-mapping";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { TrekMap } from "@/components/trek-map";
import { locations, locationDates, mapsLink } from "@/content/locations";
export const metadata: Metadata = {
  title: "Places you will visit | HKS Korea Trek",
};
export default function PlacesPage() {
  return (
    <ExploreLayout section="places">
      <div className="guide-notice">
        Follow the journey from royal Seoul to the border landscapes of Paju,
        then south to Busan’s waterfront and the historic temples of Gyeongju.
        Open a map pin to explore each stop.
      </div>
      <TrekMap />
      <section id="destinations" className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A CLOSER LOOK AT EACH STOP</span>
            <h2>From Seoul to the southern coast.</h2>
          </div>
          <Link className="guide-text-link" href="/#itinerary">
            Full day-by-day itinerary <ArrowUpRight size={15} />
          </Link>
        </div>
        {["Seoul area", "Paju", "Busan", "Gyeongju"].map((city) => (
          <section className="place-region" key={city}>
            <h3>
              <MapPin size={20} />
              {city}
            </h3>
            <div className="guide-card-grid">
              {locations
                .filter((p) => p.city === city)
                .map((p) => (
                  <article className="guide-card" key={p.id}>
                    <CardPhoto
                      photo={locationPhotos[p.id]}
                      caption={
                        p.id === "samsung"
                          ? "Samsung · industry and innovation"
                          : p.id === "imjingak"
                            ? "Paju / DMZ area · reference location"
                            : undefined
                      }
                    />
                    <div className="guide-card-meta">
                      <span>{p.category}</span>
                      <span>{locationDates(p)}</span>
                    </div>
                    <h3>{p.name}</h3>
                    <p className="guide-affiliation" lang="ko">
                      {p.korean}
                    </p>
                    <p>{p.description}</p>
                    {p.pinNote && (
                      <p className="guide-location-note">{p.pinNote}</p>
                    )}
                    <a
                      className="guide-text-link"
                      href={mapsLink(p)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in Google Maps <ArrowUpRight size={15} />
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
