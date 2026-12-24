"use client";
import { useT } from "@/components/language-provider";
import { CardPhoto } from "@/components/card-photo";
import { foodPhotos } from "@/content/photo-mapping";
import Link from "next/link";
import { ArrowUpRight, Utensils } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { foods } from "@/content/explore";
export default function FoodPage() {
  const t = useT();
  return (
    <ExploreLayout section="food">
      <div className="guide-notice">
        {t(
          "Discover Korea through the pleasures of the table: a warming bowl of soup, the aroma of tea, the energy of a seafood market, and the conversation that comes with a shared meal.",
        )}
      </div>
      <section id="tastes" className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("AROUND THE TABLE")}</span>
            <h2>{t("Discover Korea through its food.")}</h2>
          </div>
          <Utensils size={30} />
        </div>
        <div className="guide-card-grid">
          {foods.map((f, i) => (
            <article className="guide-card food-card" key={f.title}>
              <CardPhoto photo={foodPhotos[i]} />
              <div className="guide-card-meta">
                <span>{t(f.label)}</span>
              </div>
              <span className="food-korean" lang="ko">
                {t(f.korean)}
              </span>
              <h3>{t(f.title)}</h3>
              <p className="guide-affiliation">{t(f.when)}</p>
              <p>{t(f.description)}</p>
              {f.links.length > 0 && (
                <div className="guide-link-row">
                  {f.links.map((link) => (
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
              )}
              <div className="guide-card-bottom">{t(f.note)}</div>
            </article>
          ))}
        </div>
        <div className="guide-callout">
          <h3>{t("Dietary needs? Tell us ahead of time.")}</h3>
          <p>
            {t(
              "Vegetarian participants and those with dietary restrictions are welcome. Contact the team about allergies, dietary requirements, and meal arrangements before the trek.",
            )}
          </p>
          <Link className="button" href="/#contacts">
            {t("Contact the organizing team ")}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </ExploreLayout>
  );
}
