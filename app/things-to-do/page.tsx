import { CardPhoto } from "@/components/card-photo";
import { activityPhotos } from "@/content/photo-mapping";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { activities } from "@/content/explore";
import { locations, mapsLink } from "@/content/locations";
export const metadata: Metadata = {
  title: "Things you will do | HKS Korea Trek",
};
export default function ActivitiesPage() {
  return (
    <ExploreLayout section="things-to-do">
      <div className="guide-notice">
        Experience Korea at different speeds: the bustle of a market, a
        conversation about industry, a walk beside the sea, and the stillness of
        a temple evening. Here is what to look for along the way.
      </div>
      <section id="activities" className="section guide-section">
        <span className="eyebrow">THE EXPERIENCE, DAY BY DAY</span>
        <h2>Take part in the journey.</h2>
        <div className="activity-list">
          {activities.map((a, i) => {
            const location = locations.find((p) => p.id === a.locationId);
            return (
              <article key={a.title} className="activity-item">
                <CardPhoto
                  photo={activityPhotos[i]}
                  caption={
                    i === 2
                      ? "Samsung company image"
                      : i === 6
                        ? "Korean market life"
                        : undefined
                  }
                />
                <div className="activity-number">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div>
                  <div className="guide-card-meta">
                    <span>{a.category}</span>
                    <span>{a.status}</span>
                  </div>
                  <h3>{a.title}</h3>
                  <p className="guide-affiliation">
                    {a.korean} · {a.when}
                  </p>
                  <p>{a.description}</p>
                  <p className="activity-detail">{a.detail}</p>
                  {location && (
                    <a
                      className="guide-text-link"
                      href={mapsLink(location)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View location <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div className="guide-callout">
          <h3>Keep the daily schedule close.</h3>
          <p>
            The itinerary brings each day’s morning, afternoon, and evening
            plans together.
          </p>
          <Link className="button" href="/#itinerary">
            Open the itinerary <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </ExploreLayout>
  );
}
