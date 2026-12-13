"use client";
import { LanguageSelector } from "./language-selector";
import { useT } from "@/components/language-provider";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { exploreSections } from "@/content/explore";
export function SiteHeader() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
  }
  return (
    <header className="header site-header">
      <Link className="brand" href="/" onClick={close}>
        <Image
          className="brand-logo"
          src="/images/brand/korea-trek-gat-v2.png"
          alt={t("")}
          width={72}
          height={72}
          sizes="(max-width: 700px) 54px, 72px"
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
      <button
        ref={toggle}
        className="mobile-menu-toggle"
        aria-expanded={open}
        aria-controls="site-navigation"
        aria-label={t(open ? "Close navigation menu" : "Open navigation menu")}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
        <span>{t(open ? "Close" : "Menu")}</span>
      </button>
      <nav
        id="site-navigation"
        aria-label={t("Main navigation")}
        className={`site-navigation ${open ? "is-open" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            close();
            toggle.current?.focus();
          }
        }}
      >
        <Link href="/" className="mobile-nav-home" onClick={close}>
          {t("Trek home")}
        </Link>
        {exploreSections.map((section) => (
          <Link
            key={section.slug}
            href={section.href}
            className={`theme-${section.slug}`}
            aria-current={pathname === section.href ? "page" : undefined}
            onClick={close}
          >
            {t(section.short)}
          </Link>
        ))}
        <Link href="/#itinerary" onClick={close}>
          {t("Itinerary")}
        </Link>
        <Link href="/#map" onClick={close}>
          {t("Map")}
        </Link>
      </nav>
      <LanguageSelector />
    </header>
  );
}
