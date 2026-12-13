import { CardPhoto } from "@/components/card-photo";
import { foodPhotos } from "@/content/photo-mapping";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Utensils } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { foods } from "@/content/explore";
export const metadata: Metadata = {
  title: "Things you will taste | HKS Korea Trek",
};
export default function FoodPage() {
  return (
    <ExploreLayout section="food">
      <div className="guide-notice">
        A preview of the meals, drinks, and market stops named in the working
        plan. Specific dishes, tastings, dietary alternatives, and fee coverage
        are not yet confirmed.
      </div>
      <section id="tastes" className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">AROUND THE TABLE</span>
            <h2>Discover Korea through its food.</h2>
          </div>
          <Utensils size={30} />
        </div>
        <div className="guide-card-grid">
          {foods.map((f, i) => (
            <article className="guide-card food-card" key={f.title}>
              <CardPhoto
                photo={foodPhotos[i]}
                caption="Food preview · final menu to be confirmed"
              />
              <div className="guide-card-meta">
                <span>{f.label}</span>
              </div>
              <span className="food-korean" lang="ko">
                {f.korean}
              </span>
              <h3>{f.title}</h3>
              <p className="guide-affiliation">{f.when}</p>
              <p>{f.description}</p>
              <div className="guide-card-bottom">{f.note}</div>
            </article>
          ))}
        </div>
        <div className="guide-callout">
          <h3>Dietary needs? Tell us ahead of time.</h3>
          <p>
            Vegetarian participants and those with dietary restrictions are
            welcome. The info session notes that options may be limited. Contact
            the team about allergies, dietary requirements, and meal
            arrangements before the trek.
          </p>
          <Link className="button" href="/#contacts">
            Contact the organizing team <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </ExploreLayout>
  );
}
