"use client";
import { useT } from "@/components/language-provider";
import { CardPhoto } from "./card-photo";
import { sectionPhotos } from "@/content/photo-mapping";
import Link from "next/link";
import {
  Users,
  MapPinned,
  Compass,
  Utensils,
  ArrowUpRight,
} from "lucide-react";
import { exploreSections, type ExploreSlug } from "@/content/explore";
const icons = {
  people: Users,
  places: MapPinned,
  "things-to-do": Compass,
  food: Utensils,
};
export function ExploreLinks({ current }: { current?: ExploreSlug }) {
  const t = useT();
  return (
    <section className="section explore-links" id="discover">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {t(current ? "KEEP EXPLORING" : "GET TO KNOW YOUR TREK")}
          </span>
          <h2>
            {t(
              current
                ? "More to discover."
                : "People. Places. Experiences. Flavors.",
            )}
          </h2>
        </div>
        <p>
          {t(
            "Explore the conversations, stops, and experiences in the January journey.",
          )}
        </p>
      </div>
      <div className="explore-link-grid">
        {exploreSections
          .filter((s) => s.slug !== current)
          .map((s) => {
            const Icon = icons[s.slug];
            return (
              <Link
                className={`explore-link theme-${s.slug}`}
                href={s.href}
                key={s.slug}
              >
                <CardPhoto photo={sectionPhotos[s.slug]} />
                <div className="explore-link-top">
                  <Icon size={25} />
                  <span>{t(s.number)}</span>
                </div>
                <span className="explore-link-korean" lang="ko">
                  {t(s.korean)}
                </span>
                <h3>{t(s.title)}</h3>
                <p>{t(s.description)}</p>
                <span className="explore-link-cta">
                  {t("Explore ")}
                  {t(s.short.toLowerCase())} <ArrowUpRight size={17} />
                </span>
              </Link>
            );
          })}
      </div>
    </section>
  );
}
