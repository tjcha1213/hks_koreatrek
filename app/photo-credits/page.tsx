import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import photos from "@/content/photos.json";
export const metadata: Metadata = { title: "Photo credits | HKS Korea Trek" };
export default function PhotoCredits() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="section photo-credits">
          <span className="eyebrow">IMAGE SOURCES</span>
          <h1>Photo credits</h1>
          <p>
            Photography celebrates the people, places, and flavors of Korea.
            Food images illustrate the dishes and dining traditions described;
            archive group photos capture past community gatherings.
          </p>
          <p>
            Organizer portraits were matched to the names on the organizing-team
            slide. Other supplied photos come from the Korea Trek info-session
            deck. Profile photographs are credited to their publishers below.
          </p>
          <ul>
            {Object.entries(photos)
              .filter(([key]) => !["ban", "lee"].includes(key))
              .map(([key, p]) => (
                <li key={key}>
                  <strong>{p.alt}</strong>
                  <span>
                    {p.credit} · {p.license}
                  </span>
                  {p.source && (
                    <a href={p.source} target="_blank" rel="noreferrer">
                      View source ↗
                    </a>
                  )}
                  {"licenseUrl" in p && p.licenseUrl && (
                    <a href={p.licenseUrl} target="_blank" rel="noreferrer">
                      License ↗
                    </a>
                  )}
                </li>
              ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
