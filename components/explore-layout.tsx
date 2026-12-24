"use client";
import { useT } from "@/components/language-provider";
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
  const t = useT();
  const info = exploreSections.find((s) => s.slug === section)!;
  return (
    <>
      <SiteHeader />
      <main className={`guide-page theme-${section}`}>
        <section className="guide-hero">
          <Link className="guide-back" href="/">
            <ArrowLeft size={15} />
            {t(" Trek home")}
          </Link>
          <div className="guide-hero-content">
            <div>
              <span className="eyebrow">
                {t("JANUARY 2–11, 2027 · ")}
                {t(info.teaser.toUpperCase())}
              </span>
              <h1>{t(info.title)}</h1>
              <p>{t(info.description)}</p>
            </div>
            <span className="guide-korean" lang="ko">
              {t(info.korean)}
            </span>
          </div>
          <nav className="guide-subnav" aria-label={t("Explore the trek")}>
            {exploreSections.map((s) => (
              <Link
                key={s.slug}
                href={s.href}
                aria-current={section === s.slug ? "page" : undefined}
              >
                {t(s.short)}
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
