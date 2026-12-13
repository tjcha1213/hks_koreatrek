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
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="dot" /> KOREA TREK 2027
            </span>
            <h1>
              A new perspective.
              <br />A shared journey.
              <br />
              <em>안녕하세요, Korea.</em>
            </h1>
            <p>
              Nine days across Seoul, Paju, Busan, and Gyeongju. Explore Korea’s
              politics, economy, nature, and culture with the HKS community.
            </p>
            <a className="button" href="#itinerary">
              Explore the itinerary <ArrowRight size={17} />
            </a>
            <div className="hero-meta">
              <span>
                <MapPin size={15} /> Four Korean cities
              </span>
              <span>
                <CalendarDays size={15} /> {trek.dates}
              </span>
            </div>
          </div>
          <div
            className="hero-art"
            role="img"
            aria-label="Illustration of Korean mountains and a traditional pavilion"
          >
            <div className="art-sun" />
            <div className="mountain mountain-back" />
            <div className="mountain mountain-front" />
            <div className="pavilion">
              <div className="roof roof-top" />
              <div className="roof" />
              <div className="columns">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="steps" />
            </div>
            <span className="art-korean">대한민국</span>
            <div className="art-caption">
              <span>SEOUL · PAJU · BUSAN · GYEONGJU</span>
              <b>One trek. Four Korean cities.</b>
            </div>
            <span className="art-number">JANUARY 2027</span>
          </div>
        </section>
        <div className="notice">
          <span className="notice-label">YOUR KOREA JOURNEY</span>
          <p>
            January 3–11, 2027. Keep the itinerary close, explore each
            destination, and use the navigation dial to find your next stop.
          </p>
          <a href="#contacts">
            Contact the team <ArrowRight size={15} />
          </a>
        </div>
        <ExploreLinks />
        <section id="experience" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">ONE TREK, FOUR CITIES</span>
              <h2>A closer look at Korea.</h2>
            </div>
            <p>
              Policy conversations, industry visits, historic places, and time
              together.
            </p>
          </div>
          <div className="city-grid">
            {cities.map((city, i) => (
              <article className="card" key={city.name}>
                <CardPhoto photo={cityPhotos[city.name]} />
                <span className="city-korean">{city.korean}</span>
                <span className="card-number">0{i + 1}</span>
                <h3>{city.name}</h3>
                <p>{city.description}</p>
              </article>
            ))}
          </div>
        </section>
        <TrekMap />
        <section id="itinerary" className="section schedule-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">JANUARY 3–11, 2027</span>
              <h2>Your day-by-day guide.</h2>
            </div>
            <span className="tag">TREK PROGRAM · KOREA LOCAL TIME</span>
          </div>
          <p className="schedule-intro">
            Follow nine days of discovery, with each morning, afternoon, and
            evening bringing a different side of Korea into focus. All dates
            follow Korea local time.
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
                  <time dateTime={day.date}>{day.day}</time>
                  <span className="day-heading">
                    <b>{day.title}</b>
                    <small>{day.city}</small>
                  </span>
                  <span className="expand">+</span>
                </summary>
                <div className="day-program">
                  <div>
                    <span>Morning</span>
                    <p>{day.morning}</p>
                  </div>
                  <div>
                    <span>Afternoon</span>
                    <p>{day.afternoon}</p>
                  </div>
                  <div>
                    <span>Evening</span>
                    <p>{day.evening}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
        <section id="essentials" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">BEFORE YOU GO</span>
              <h2>The essentials.</h2>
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
                  "The trek begins January 3 and concludes January 11 in Seoul. Use the team’s arrival and checkout instructions to coordinate your flights and any nights outside the trek dates.",
                ],
                [
                  "Accommodation",
                  "Stay in Seoul and the Haeundae area of Busan, with an overnight temple experience at Bulguksa. Hotel details and room assignments are shared directly with participants.",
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
                  <span>0{i + 1}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </div>
              ))}
            </div>
            <aside id="updates">
              <span className="eyebrow">PARTICIPATION FEE</span>
              <h2>{trek.fee}</h2>
              <p>
                The participation fee for the nine-day trek. Contact the
                organizing team for payment instructions and questions about
                what is included.
              </p>
              <hr />
              <h3>Single-room option</h3>
              <p>
                A single-room option carries a $500 USD supplement. Contact the
                team to arrange your room preference.
              </p>
              <hr />
              <h3>Registration & payments</h3>
              <p>
                Contact the team for current availability, deposit deadlines, or
                confirmation of your participant payment.
              </p>
              <a className="button" href="#contacts">
                Contact an organizer <ArrowRight size={15} />
              </a>
            </aside>
          </div>
        </section>
        <section id="faq" className="section faq">
          <div>
            <span className="eyebrow">TRAVEL QUESTIONS</span>
            <h2>Your questions, answered.</h2>
            <MessagesSquare size={28} />
          </div>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="contacts" className="section contacts">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MEET THE ORGANIZING TEAM</span>
              <h2>We’re here to help.</h2>
            </div>
            <p>
              Questions about the program, registration, or logistics? Meet the
              team helping bring the journey together.
            </p>
          </div>
          <OrganizerCards />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
