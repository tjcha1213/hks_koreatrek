import type { Metadata } from "next";
import { ArrowUpRight, Users } from "lucide-react";
import { ExploreLayout } from "@/components/explore-layout";
import { plannedPeople } from "@/content/explore";
import { OrganizerCards } from "@/components/organizer-cards";
import { CardPhoto } from "@/components/card-photo";
import { peoplePhotos, institutionPhotos } from "@/content/photo-mapping";
export const metadata: Metadata = {
  title: "People you will meet | HKS Korea Trek",
};
export default function PeoplePage() {
  return (
    <ExploreLayout section="people">
      <div className="guide-notice">
        Guest meetings and institutional visits are planned, not confirmed
        appointments. The team will share final speakers and venues.
      </div>
      <section className="section guide-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">POLICY, BUSINESS & COMMUNITY</span>
            <h2>Conversations on the itinerary.</h2>
          </div>
          <Users size={30} />
        </div>
        <div className="guide-card-grid people-card-grid">
          {plannedPeople.map((p, i) => (
            <article className="guide-card" key={p.name}>
              <CardPhoto
                photo={peoplePhotos[p.name]}
                portrait={p.name !== "HKS alumni in Korea"}
                caption={
                  p.name === "HKS alumni in Korea"
                    ? "Info-session photo · January attendees to be announced"
                    : undefined
                }
              />
              <div className="guide-card-meta">
                <span>PLANNED CONVERSATION</span>
                <span>0{i + 1}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="guide-affiliation">{p.affiliation}</p>
              <p>{p.description}</p>
              {p.name === "Jong-Ha Yoon" && (
                <a
                  className="guide-text-link"
                  href="https://www.mbkpartners.com/category/team/"
                  target="_blank"
                  rel="noreferrer"
                >
                  MBK profile <ArrowUpRight size={14} />
                </a>
              )}
              {p.name === "Park Young-sun" && (
                <a
                  className="guide-text-link"
                  href="https://www.rockefellerfoundation.org/profiles/young-sun-park/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Speaker biography <ArrowUpRight size={14} />
                </a>
              )}
              <div className="guide-card-bottom">{p.when}</div>
            </article>
          ))}
        </div>
      </section>
      <section className="section guide-band">
        <span className="eyebrow">INSTITUTIONAL VISITS</span>
        <h2>Meet teams shaping industry.</h2>
        <div className="guide-compact-grid">
          {[
            [
              "Hanwha",
              "January 5",
              "A planned company visit and lunch after the War Memorial program.",
            ],
            [
              "Samsung Innovation Museum",
              "January 6",
              "A planned museum visit in Suwon during the Seoul-area innovation day.",
            ],
            [
              "Naver AI",
              "January 6",
              "A planned afternoon visit. Hosts, access, and the format remain to be confirmed.",
            ],
          ].map(([name, date, description]) => (
            <article key={name}>
              <CardPhoto
                photo={institutionPhotos[name]}
                caption={
                  name === "Samsung Innovation Museum"
                    ? "Samsung company image · museum visit planned"
                    : undefined
                }
              />
              <span className="eyebrow">{date}</span>
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section guide-section">
        <span className="eyebrow">FEATURED IN THE INFO SESSION</span>
        <h2>Additional prospective conversations.</h2>
        <p className="guide-intro">
          These names appeared in the info-session deck but do not have a dated
          appointment in the current January plan.
        </p>
        <div className="guide-card-grid people-card-grid">
          <article className="guide-card">
            <CardPhoto photo="lee" portrait />
            <span className="guide-status">DATE NOT CONFIRMED</span>
            <h3>Lee Myung-bak</h3>
            <p>
              Former president of the Republic of Korea, featured in the deck’s
              politics section. A meeting is not scheduled in the current
              January itinerary.
            </p>
          </article>
          <article className="guide-card">
            <CardPhoto photo="ban" portrait />
            <span className="guide-status">DATE NOT CONFIRMED</span>
            <h3>Ban Ki-moon</h3>
            <p>
              Former Secretary-General of the United Nations, featured in the
              info-session deck. A meeting is not scheduled in the current
              January itinerary.
            </p>
            <a
              className="guide-text-link"
              href="https://www.un.org/sg/en/former-sg/ban-ki-moon"
              target="_blank"
              rel="noreferrer"
            >
              UN biography <ArrowUpRight size={14} />
            </a>
          </article>
        </div>
      </section>
      <section className="section contacts">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR FIRST POINT OF CONTACT</span>
            <h2>The organizing team.</h2>
          </div>
          <p>
            For registration, dietary needs, or details about the program, reach
            out to the team.
          </p>
        </div>
        <OrganizerCards />
      </section>
    </ExploreLayout>
  );
}
