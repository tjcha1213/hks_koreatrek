"use client";
import { useT } from "@/components/language-provider";
import { CardPhoto } from "@/components/card-photo";
import { activityPhotos } from "@/content/photo-mapping";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { activities } from "@/content/explore";
import { locations, mapsLink } from "@/content/locations";
export default function ActivitiesPage() {
  const t = useT();
  return (
    <ExploreLayout section="things-to-do">
      <div className="guide-notice">
        {t(
          "Experience Korea at different speeds: the bustle of a market, a conversation about industry, a walk beside the sea, and the stillness of a temple evening. Here is what to look for along the way.",
        )}
      </div>
      <section id="activities" className="section guide-section">
        <span className="eyebrow">{t("THE EXPERIENCE, DAY BY DAY")}</span>
        <h2>{t("Take part in the journey.")}</h2>
        <div className="activity-list">
          {activities.map((a, i) => {
            const location = locations.find((p) => p.id === a.locationId);
            return (
              <article key={a.title} className="activity-item">
                <CardPhoto photo={activityPhotos[i]} />
                <div className="activity-number">
                  {t(String(i + 1).padStart(2, "0"))}
                </div>
                <div>
                  <div className="guide-card-meta">
                    <span>{t(a.category)}</span>
                    <span>{t(a.status)}</span>
                  </div>
                  <h3>{t(a.title)}</h3>
                  <p className="guide-affiliation">
                    {t(a.korean)}
                    {t(" · ")}
                    {t(a.when)}
                  </p>
                  <p>{t(a.description)}</p>
                  <p className="activity-detail">{t(a.detail)}</p>
                  {location && (
                    <a
                      className="guide-text-link"
                      href={mapsLink(location)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t("View location ")}
                      <ArrowUpRight size={15} />
                    </a>
                  )}
                  <div className="guide-link-row">
                    {a.links.map((link) => (
                      <a
                        className="guide-text-link"
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        key={link.url}
                      >
                        {t(`${link.label} `)}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="guide-callout">
          <h3>{t("Keep the daily schedule close.")}</h3>
          <p>
            {t(
              "The itinerary brings each day’s morning, afternoon, and evening plans together.",
            )}
          </p>
          <Link className="button" href="/#itinerary">
            {t("Open the itinerary ")}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </ExploreLayout>
  );
}
