"use client";
import { useT } from "@/components/language-provider";
import Image from "next/image";
import { CardPhoto } from "@/components/card-photo";
import { cityPhotos } from "@/content/photo-mapping";
import { OrganizerCards } from "@/components/organizer-cards";
import { TrekMap } from "@/components/trek-map";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ExploreLinks } from "@/components/explore-links";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Backpack,
  MessagesSquare,
  MapPin,
} from "lucide-react";
import { trek, cities, itinerary, faqs } from "@/content/trek";
export default function Home() {
  const t = useT();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="dot" />
              {t(" KOREA TREK 2027")}
            </span>
            <h1>
              {t("A new perspective.")}
              <br />
              {t("A shared journey.")}
              <br />
              <em>{t("안녕하세요, Korea.")}</em>
            </h1>
            <p>
              {t(
                "Ten days across Seoul, Paju, Busan, and Gyeongju. Explore Korea’s politics, economy, nature, and culture with the HKS community.",
              )}
            </p>
            <a className="button" href="#itinerary">
              {t("Explore the itinerary ")}
              <ArrowRight size={17} />
            </a>
            <div className="hero-meta">
              <span>
                <MapPin size={15} />
                {t(" Four Korean cities")}
              </span>
              <span>
                <CalendarDays size={15} /> {t(trek.dates)}
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-logo-frame">
              <Image
                src="/images/brand/korea-trek-mountains-v5.png"
                alt={t(
                  "Green Korean mountains above blue waves, with a yellow full moon on the left and a red sun on the right",
                )}
                fill
                sizes="(max-width: 600px) 80vw, 440px"
                quality={90}
                priority
                className="hero-logo"
              />
            </div>
            <span className="art-korean">{t("대한민국")}</span>
            <div className="art-caption">
              <span>{t("SEOUL · PAJU · BUSAN · GYEONGJU")}</span>
              <b>{t("One trek. Four Korean cities.")}</b>
            </div>
            <span className="art-number">{t("JANUARY 2027")}</span>
          </div>
        </section>
        <div className="notice">
          <span className="notice-label">{t("YOUR KOREA JOURNEY")}</span>
          <p>
            {t(
              "January 2–11, 2027. Keep the itinerary close, explore each destination, and use the navigation dial to find your next stop.",
            )}
          </p>
          <a href="#contacts">
            {t("Contact the team ")}
            <ArrowRight size={15} />
          </a>
        </div>
        <section
          id="infosession"
          className="section film-section infosession-section"
        >
          <div className="film-copy">
            <span className="eyebrow">{t("KOREA TREK 2027")}</span>
            <h2>{t("Watch the info session.")}</h2>
            <p>
              {t(
                "Get an overview of the 2027 Korea Trek, including the journey, program, and what participants can expect.",
              )}
            </p>
            <a
              className="film-link"
              href="/videos/korea-trek-infosession.mp4"
              target="_blank"
              rel="noreferrer"
            >
              {t("Open the recording")}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="film-player">
            <video
              controls
              preload="metadata"
              playsInline
              aria-label={t("Korea Trek 2027 information session recording")}
            >
              <source
                src="/videos/korea-trek-infosession.mp4"
                type="video/mp4"
              />
              {t(
                "Your browser does not support embedded video. Use the open recording link to watch it.",
              )}
            </video>
          </div>
        </section>
        <section id="film" className="section film-section">
          <div className="film-copy">
            <span className="eyebrow">{t("A LOOK BACK")}</span>
            <h2>{t("Last year’s Korea Trek.")}</h2>
            <p>
              {t(
                "This film captures last year’s trek—the people, places, and shared experiences that made it an unforgettable HKS journey.",
              )}
            </p>
            <a
              className="film-link"
              href="https://www.youtube.com/watch?v=xhHKPwcPcmQ"
              target="_blank"
              rel="noreferrer"
            >
              {t("Watch on YouTube")}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="film-player">
            <iframe
              src="https://www.youtube-nocookie.com/embed/xhHKPwcPcmQ?rel=0"
              title={t("Film from last year’s HKS Korea Trek")}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
              allowFullScreen
            />
          </div>
        </section>
        <ExploreLinks />
        <section id="experience" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("ONE TREK, FOUR CITIES")}</span>
              <h2>{t("A closer look at Korea.")}</h2>
            </div>
            <p>
              {t(
                "Policy conversations, industry visits, historic places, and time together.",
              )}
            </p>
          </div>
          <div className="city-grid">
            {cities.map((city, i) => (
              <article className="card" key={city.name}>
                <CardPhoto photo={cityPhotos[city.name]} />
                <span className="city-korean">{t(city.korean)}</span>
                <span className="card-number">
                  {t("0")}
                  {t(i + 1)}
                </span>
                <h3>{t(city.name)}</h3>
                <p>{t(city.description)}</p>
              </article>
            ))}
          </div>
        </section>
        <TrekMap />
        <section id="itinerary" className="section schedule-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("JANUARY 2–11, 2027")}</span>
              <h2>{t("Your day-by-day guide.")}</h2>
            </div>
            <span className="tag">{t("TREK PROGRAM · KOREA LOCAL TIME")}</span>
          </div>
          <p className="schedule-intro">
            {t(
              "Follow ten days of discovery, with each morning, afternoon, and evening bringing a different side of Korea into focus. All dates follow Korea local time.",
            )}
          </p>
          <div className="schedule">
            {itinerary.map((day, i) => (
              <details
                id={`day-${day.date}`}
                className="schedule-day"
                key={day.date}
                open={i === 0}
              >
                <summary>
                  <time dateTime={day.date}>{t(day.day)}</time>
                  <span className="day-heading">
                    <b>{t(day.title)}</b>
                    <small>{t(day.city)}</small>
                  </span>
                  <span className="expand">{t("+")}</span>
                </summary>
                <div className="day-program">
                  <div>
                    <span>{t("Morning")}</span>
                    <p>{t(day.morning)}</p>
                  </div>
                  <div>
                    <span>{t("Afternoon")}</span>
                    <p>{t(day.afternoon)}</p>
                  </div>
                  <div>
                    <span>{t("Evening")}</span>
                    <p>{t(day.evening)}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
        <section id="essentials" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("BEFORE YOU GO")}</span>
              <h2>{t("The essentials.")}</h2>
            </div>
            <Backpack size={32} />
          </div>
          <div className="essentials-grid">
            <div className="checklist">
              {[
                [
                  "Participation",
                  "Full participation is required. Students from Cambridge-area schools and significant others are welcome, subject to registration availability.",
                ],
                [
                  "Arrival & departure",
                  "The trek begins with arrival and hotel check-in on January 2 and concludes with return travel to Boston on January 11. Use the team’s airport, hotel, and checkout instructions to coordinate each transfer.",
                ],
                [
                  "Accommodation",
                  "Stay in Seoul and Busan, with an overnight temple experience at Bulguksa. Hotel details and room assignments are shared directly with participants.",
                ],
                [
                  "Intercity transport",
                  "Intercity travel is included. Follow the itinerary’s bus journeys south to Busan, onward to Gyeongju, and back to Seoul; keep the team’s departure instructions handy.",
                ],
                [
                  "Entry & dietary needs",
                  "Arrange your own entry requirements; visa sponsorship is not available. Share dietary restrictions with the team in advance.",
                ],
              ].map(([title, description], i) => (
                <div key={title}>
                  <span>
                    {t("0")}
                    {t(i + 1)}
                  </span>
                  <div>
                    <strong>{t(title)}</strong>
                    <p>{t(description)}</p>
                  </div>
                </div>
              ))}
            </div>
            <aside id="updates">
              <span className="eyebrow">{t("PARTICIPATION FEE")}</span>
              <h2>{t(trek.fee)}</h2>
              <p>
                {t(
                  "The participation fee for the nine-day trek. Contact the organizing team for payment instructions and questions about what is included.",
                )}
              </p>
              <hr />
              <h3>{t("Single-room option")}</h3>
              <p>
                {t(
                  "A single-room option carries a $500 USD supplement. Contact the team to arrange your room preference.",
                )}
              </p>
              <hr />
              <h3>{t("Registration & payments")}</h3>
              <p>
                {t(
                  "Contact the team for current availability, deposit deadlines, or confirmation of your participant payment.",
                )}
              </p>
              <a className="button" href="#contacts">
                {t("Contact an organizer ")}
                <ArrowRight size={15} />
              </a>
            </aside>
          </div>
        </section>
        <section id="faq" className="section faq">
          <div>
            <span className="eyebrow">{t("TRAVEL QUESTIONS")}</span>
            <h2>{t("Your questions, answered.")}</h2>
            <MessagesSquare size={28} />
          </div>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {t(q)}
                  <span>{t("+")}</span>
                </summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="contacts" className="section contacts">
          <div className="section-heading">
            <div>
              <span className="eyebrow">{t("MEET THE ORGANIZING TEAM")}</span>
              <h2>{t("We’re here to help.")}</h2>
            </div>
            <p>
              {t(
                "Questions about the program, registration, or logistics? Meet the team helping bring the journey together.",
              )}
            </p>
          </div>
          <OrganizerCards />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
