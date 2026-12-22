"use client";
import { LanguageSelector } from "./language-selector";
import { useT } from "@/components/language-provider";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { exploreSections } from "@/content/explore";
export function SiteHeader() {
  const t = useT();
  const pathname = usePathname();
  return (
    <header className="header site-header">
      <Link className="brand" href="/">
        <Image
          className="brand-logo"
          src="/images/brand/korea-trek-gat-v2.png"
          alt={t("")}
          width={72}
          height={72}
          sizes="(max-width: 700px) 42px, 72px"
          priority
        />
        <span>
          HKS <b>KOREA TREK</b>
          <small>
            {t(
              pathname.startsWith("/organizers")
                ? "ORGANIZER PORTAL"
                : "HARVARD KENNEDY SCHOOL",
            )}
          </small>
        </span>
      </Link>
      <nav
        id="site-navigation"
        aria-label={t("Main navigation")}
        className="site-navigation"
      >
        {exploreSections.map((section) => (
          <Link
            key={section.slug}
            href={section.href}
            className={`theme-${section.slug}`}
            aria-current={pathname === section.href ? "page" : undefined}
          >
            {t(section.short)}
          </Link>
        ))}
        <Link href="/#infosession">{t("Info session")}</Link>
        <Link href="/#itinerary">{t("Itinerary")}</Link>
        <Link href="/#map">{t("Map")}</Link>
      </nav>
      <LanguageSelector />
    </header>
  );
}
