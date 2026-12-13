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
  return (
    <section className="section explore-links" id="discover">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {current ? "KEEP EXPLORING" : "GET TO KNOW YOUR TREK"}
          </span>
          <h2>
            {current
              ? "More to discover."
              : "People. Places. Experiences. Flavors."}
          </h2>
        </div>
        <p>
          Explore the conversations, stops, and experiences in the January
          program.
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
                  <span>{s.number}</span>
                </div>
                <span className="explore-link-korean" lang="ko">
                  {s.korean}
                </span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <span className="explore-link-cta">
                  Explore {s.short.toLowerCase()} <ArrowUpRight size={17} />
                </span>
              </Link>
            );
          })}
      </div>
    </section>
  );
}
