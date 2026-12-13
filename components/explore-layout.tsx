import { GuideReading } from "./guide-reading";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { exploreSections, type ExploreSlug } from "@/content/explore";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { ExploreLinks } from "./explore-links";
export function ExploreLayout({
  section,
  children,
  bottomSection,
}: {
  section: ExploreSlug;
  children: React.ReactNode;
  bottomSection?: React.ReactNode;
}) {
  const info = exploreSections.find((s) => s.slug === section)!;
  return (
    <>
      <SiteHeader />
      <main className={`guide-page theme-${section}`}>
        <section className="guide-hero">
          <Link className="guide-back" href="/">
            <ArrowLeft size={15} /> Trek home
          </Link>
          <div className="guide-hero-content">
            <div>
              <span className="eyebrow">
                JANUARY 3–11, 2027 · {info.teaser.toUpperCase()}
              </span>
              <h1>{info.title}</h1>
              <p>{info.description}</p>
            </div>
            <span className="guide-korean" lang="ko">
              {info.korean}
            </span>
          </div>
          <nav className="guide-subnav" aria-label="Explore the trek">
            {exploreSections.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                aria-current={section === s.slug ? "page" : undefined}
              >
                {s.short}
              </Link>
            ))}
          </nav>
        </section>
        {children}
        <GuideReading section={section} />
        <ExploreLinks current={section} />
        {bottomSection}
      </main>
      <SiteFooter />
    </>
  );
}
