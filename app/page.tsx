import Link from "next/link";
import { TrekMap } from "@/components/trek-map";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Backpack,
  MessagesSquare,
  MapPin,
  LockKeyhole,
  Globe2,
} from "lucide-react";
import { trek, team, cities, itinerary, faqs } from "@/content/trek";
export default function Home() {
  return (
    <>
      <header className="header">
        <Link className="brand" href="/">
          <span className="brand-mark">韓</span>
          <span>
            HKS <b>KOREA TREK</b>
            <small>HARVARD KENNEDY SCHOOL</small>
          </span>
        </Link>
        <nav>
          <a href="#experience">The trek</a>
          <a href="#itinerary">Itinerary</a>
          <a href="#map">Map</a>
          <a href="#essentials">Essentials</a>
          <Link className="nav-portal" href="/organizers">
            <LockKeyhole size={14} /> Organizer portal{" "}
            <ArrowUpRight size={14} />
          </Link>
        </nav>
      </header>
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
          <span className="notice-label">BEFORE YOU TRAVEL</span>
          <p>
            The dates are January 3–11, 2027. The daily program below is a
            working draft; visits and travel arrangements may change.
          </p>
          <a href="#contacts">
            Contact the team <ArrowRight size={15} />
          </a>
        </div>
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
            <span className="tag">DRAFT PROGRAM · KOREA LOCAL TIME</span>
          </div>
          <p className="schedule-intro">
            Based on the organizing team’s working logistics plan. Named visits
            and speakers are planned, not confirmed appointments. Exact meeting
            times will be shared separately.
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
                  "The trek runs January 3–11. The working plan also contains January 2 pre-arrival arrangements; confirm your arrival, first hotel night, and departure timing before booking.",
                ],
                [
                  "Accommodation",
                  "Seoul, Haeundae in Busan, and a Bulguksa temple stay feature in the plan. The team will confirm hotel details and share room assignments privately.",
                ],
                [
                  "Intercity transport",
                  "Round-trip intercity travel is included according to the info session. Train versus bus arrangements remain to be finalized.",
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
                The fee published in the info-session deck. Confirm the complete
                inclusions and payment instructions with the team.
              </p>
              <hr />
              <h3>Single-room option</h3>
              <p>
                The logistics budget lists a $500 USD supplement. Availability
                and the final charge require organizer confirmation.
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
            <span className="eyebrow">FROM THE INFO SESSION</span>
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
              Questions about the program, registration, or logistics? Reach out
              using the contacts from the info session.
            </p>
          </div>
          <div className="city-grid">
            {team.map((person) => (
              <article key={person.email}>
                <span className="eyebrow">{person.program}</span>
                <h3>{person.name}</h3>
                <a href={`mailto:${person.email}`}>
                  {person.email} <ArrowUpRight size={13} />
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <Link className="brand" href="/">
          <Globe2 />
          <span>
            HKS <b>KOREA TREK</b>
          </span>
        </Link>
        <p>A student-led trek. Not an official Harvard University website.</p>
        <a href="#">Back to top ↑</a>
      </footer>
    </>
  );
}
