"use client";
import { useT } from "@/components/language-provider";
import { ArrowUpRight, Users } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { institutions, plannedPeople } from "@/content/explore";
import { OrganizerCards } from "@/components/organizer-cards";
import { CardPhoto } from "@/components/card-photo";
import { peoplePhotos, institutionPhotos } from "@/content/photo-mapping";
export default function PeoplePage() {
  const t = useT();
  return (
    <ExploreLayout
      section="people"
      bottomSection={
        <section id="organizing-team" className="section contacts">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {t("YOUR FIRST POINT OF CONTACT")}
              </span>
              <h2>{t("The organizing team.")}</h2>
            </div>
            <p>
              {t(
                "For registration, dietary needs, or details about the program, reach out to the team.",
              )}
            </p>
          </div>
          <OrganizerCards />
        </section>
      }
    >
      <div className="guide-notice">
        {t(
          "Get to know the people bringing Korea’s public life, business, and HKS community into the conversation. Each encounter offers a personal perspective to carry into the rest of the journey.",
        )}
      </div>
      <section id="conversations" className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("POLICY, BUSINESS & COMMUNITY")}</span>
            <h2>{t("Conversations on the itinerary.")}</h2>
          </div>
          <Users size={30} />
        </div>
        <div className="guide-card-grid people-card-grid">
          {plannedPeople.map((p, i) => (
            <article className="guide-card" key={p.name}>
              {peoplePhotos[p.name] && (
                <CardPhoto
                  photo={peoplePhotos[p.name]!}
                  portrait={p.name !== "HKS Alumni in Korea"}
                />
              )}
              <div className="guide-card-meta">
                <span>{t("MEET & CONNECT")}</span>
                <span>
                  {t("0")}
                  {t(i + 1)}
                </span>
              </div>
              <h3>{t(p.name)}</h3>
              <p className="guide-affiliation">{t(p.affiliation)}</p>
              <p>{t(p.description)}</p>
              {p.profileUrl && (
                <a
                  className="guide-text-link"
                  href={p.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(`${p.profileLabel} `)}
                  <ArrowUpRight size={14} />
                </a>
              )}
              <div className="guide-card-bottom">{t(p.when)}</div>
            </article>
          ))}
        </div>
      </section>
      <section id="institutions" className="section guide-band">
        <span className="eyebrow">{t("INSTITUTIONAL VISITS")}</span>
        <h2>{t("Meet teams shaping industry.")}</h2>
        <div className="guide-compact-grid">
          {institutions.map((institution) => (
            <article key={institution.name}>
              <CardPhoto photo={institutionPhotos[institution.name]} />
              <span className="eyebrow">{t(institution.date)}</span>
              <h3>{t(institution.name)}</h3>
              <p>{t(institution.description)}</p>
              <a
                className="guide-text-link"
                href={institution.website}
                target="_blank"
                rel="noreferrer"
              >
                {t("Visit official website ")}
                <ArrowUpRight size={14} />
              </a>
            </article>
          ))}
        </div>
      </section>
    </ExploreLayout>
  );
}
