import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Compass,
  CalendarDays,
  Backpack,
  MessagesSquare,
  MapPin,
  LockKeyhole,
  Globe2,
} from "lucide-react";
const preparations = [
  "Check your passport validity and entry requirements",
  "Wait for confirmed dates before booking travel",
  "Review the packing and arrival guide when published",
  "Save the organizer contact details when announced",
];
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
              <span className="dot" /> A STUDENT-LED JOURNEY
            </span>
            <h1>
              A new perspective.
              <br />A shared journey.
              <br />
              <em>안녕하세요, Korea.</em>
            </h1>
            <p>
              Discover Korea through its people, policy, and culture. Your home
              base for everything Korea Trek.
            </p>
            <a className="button" href="#essentials">
              Get trek-ready <ArrowRight size={17} />
            </a>
            <div className="hero-meta">
              <span>
                <MapPin size={15} /> South Korea
              </span>
              <span>
                <CalendarDays size={15} /> Dates to be announced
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
              <span>LEARN. CONNECT. EXPLORE.</span>
              <b>One trek. Many perspectives.</b>
            </div>
            <span className="art-number">01 / KOREA</span>
          </div>
        </section>
        <div className="notice">
          <span className="notice-label">TREK UPDATE</span>
          <p>
            Planning is underway. Confirmed dates, program details, and
            registration information will be posted here.
          </p>
          <a href="#updates">
            Latest updates <ArrowRight size={15} />
          </a>
        </div>
        <section id="experience" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR TREK, AT A GLANCE</span>
              <h2>More than a destination.</h2>
            </div>
            <p>
              A space to prepare, stay connected, and make the most of the
              journey together.
            </p>
          </div>
          <div className="cards">
            <a href="#itinerary" className="card">
              <CalendarDays />
              <span className="card-number">01</span>
              <h3>The itinerary</h3>
              <p>
                Follow the journey, from policy conversations to cultural
                experiences.
              </p>
              <span className="card-link">
                Explore the program <ArrowUpRight size={17} />
              </span>
            </a>
            <a href="#essentials" className="card">
              <Backpack />
              <span className="card-number">02</span>
              <h3>Before you go</h3>
              <p>
                Your starting point for travel preparation, packing, and arrival
                details.
              </p>
              <span className="card-link">
                View essentials <ArrowUpRight size={17} />
              </span>
            </a>
            <a href="#faq" className="card">
              <MessagesSquare />
              <span className="card-number">03</span>
              <h3>Stay in the loop</h3>
              <p>
                Find answers to common questions and the latest organizer
                updates.
              </p>
              <span className="card-link">
                Find your answers <ArrowUpRight size={17} />
              </span>
            </a>
          </div>
        </section>
        <section id="itinerary" className="section itinerary">
          <div>
            <span className="eyebrow">THE JOURNEY AHEAD</span>
            <h2>A closer look at Korea.</h2>
            <p>
              The program is being developed. Locations, visits, and timings
              will appear here once confirmed.
            </p>
            <span className="tag">PROGRAM IN DEVELOPMENT</span>
          </div>
          <div className="program-list">
            {[
              [
                "01",
                "Policy & public leadership",
                "Conversations about governance and Korea’s place in the world.",
              ],
              [
                "02",
                "Innovation & industry",
                "Perspectives on the ideas and institutions shaping the future.",
              ],
              [
                "03",
                "Culture & connection",
                "Shared experiences that bring us closer to Korea and each other.",
              ],
            ].map(([n, t, d]) => (
              <div key={n}>
                <span>{n}</span>
                <div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
                <Compass size={20} />
              </div>
            ))}
            <small>
              Program themes are illustrative; visits are not yet confirmed.
            </small>
          </div>
        </section>
        <section id="essentials" className="section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">BEFORE YOU TAKE OFF</span>
              <h2>A little preparation goes a long way.</h2>
            </div>
            <Backpack size={32} />
          </div>
          <div className="essentials-grid">
            <div className="checklist">
              {preparations.map((p, i) => (
                <div key={p}>
                  <span>0{i + 1}</span>
                  {p}
                </div>
              ))}
            </div>
            <aside id="updates">
              <span className="eyebrow">ANNOUNCEMENTS</span>
              <h3>Welcome to your trek hub.</h3>
              <p>
                This is where the organizing team will share confirmed plans and
                important updates.
              </p>
              <hr />
              <span className="tag">COMING SOON</span>
              <p>
                Registration • Trip dates • Payment instructions • Organizer
                contacts
              </p>
            </aside>
          </div>
        </section>
        <section id="faq" className="section faq">
          <div>
            <span className="eyebrow">GOOD TO KNOW</span>
            <h2>A few common questions.</h2>
          </div>
          <div>
            {[
              [
                "When is the trek?",
                "Dates are being finalized. Please wait for a confirmed announcement before making bookings.",
              ],
              [
                "How do I register and pay?",
                "Registration, costs, and payment instructions will be published by the organizing team. This site does not currently collect payments.",
              ],
              [
                "Where will trip updates appear?",
                "Check the announcements section of this hub. The team will add the official communication channel when it is confirmed.",
              ],
              [
                "Who can access the organizer portal?",
                "Only approved organizers can access the portal and its payment records. Participant-facing information is available on this page.",
              ],
            ].map(([q, a]) => (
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
