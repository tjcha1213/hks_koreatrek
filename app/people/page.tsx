"use client";
import { useT } from "@/components/language-provider";
import { ArrowUpRight, Users } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { plannedPeople } from "@/content/explore";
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
              {p.name === "Park Young-sun" && (
                <a
                  className="guide-text-link"
                  href="https://www.rockefellerfoundation.org/profiles/young-sun-park/"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("Speaker biography ")}
                  <ArrowUpRight size={14} />
                </a>
              )}
              {p.name === "Park Soo-Young" && (
                <a
                  className="guide-text-link"
                  href="https://en.namu.wiki/w/%EB%B0%95%EC%88%98%EC%98%81"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("Speaker profile ")}
                  <ArrowUpRight size={14} />
                </a>
              )}
              {p.name === "Kim Hyun-gyeom" && (
                <a
                  className="guide-text-link"
                  href="https://namu.wiki/w/%EA%B9%80%ED%98%84%EA%B2%B8(1961)"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("Speaker profile ")}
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
          {[
            [
              "Hanwha Aerospace",
              "January 5",
              "Meet Hanwha Aerospace during a day connecting Korea’s industrial development with its security history. The visit offers a closer look at aerospace and defense technology before the group continues toward Paju and the DMZ.",
            ],
            [
              "Samsung Innovation Museum",
              "January 6",
              "Travel to Suwon to explore how electronics transformed daily life. Historical inventions, semiconductors, displays, and mobile technology connect the story of scientific discovery with the products we use every day.",
            ],
            [
              "Naver AI",
              "January 6",
              "Explore Korea’s digital economy through a visit to Naver AI. Bring questions about the relationship between artificial intelligence, online services, and the people who use them—a contemporary counterpart to the morning’s history of invention.",
            ],
            [
              "Panstar",
              "January 7",
              "Begin with Panstar’s newest maritime milestone: in 2026, the Panstar Acro completed a 50-day trial round trip from Busan through the Northern Sea Route to European ports and back, the first such round trip by a Korean carrier’s container ship. Then explore the company’s established passenger, freight, cruise, and logistics businesses connecting Korea, Japan, and China, and continue the conversation over dinner.",
            ],
          ].map(([name, date, description]) => (
            <article key={name}>
              <CardPhoto photo={institutionPhotos[name]} />
              <span className="eyebrow">{t(date)}</span>
              <h3>{t(name)}</h3>
              <p>{t(description)}</p>
            </article>
          ))}
        </div>
      </section>
    </ExploreLayout>
  );
}
