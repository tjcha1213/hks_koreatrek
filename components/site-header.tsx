"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Menu, X, LockKeyhole, ArrowUpRight } from "lucide-react";
import { exploreSections } from "@/content/explore";
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
  }
  return (
    <header className="header site-header">
      <Link className="brand" href="/" onClick={close}>
        <span className="brand-mark">韓</span>
        <span>
          HKS <b>KOREA TREK</b>
          <small>
            {pathname.startsWith("/organizers")
              ? "ORGANIZER PORTAL"
              : "HARVARD KENNEDY SCHOOL"}
          </small>
        </span>
      </Link>
      <button
        ref={toggle}
        className="mobile-menu-toggle"
        aria-expanded={open}
        aria-controls="site-navigation"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
        <span>{open ? "Close" : "Menu"}</span>
      </button>
      <nav
        id="site-navigation"
        aria-label="Main navigation"
        className={`site-navigation ${open ? "is-open" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            close();
            toggle.current?.focus();
          }
        }}
      >
        <Link href="/" className="mobile-nav-home" onClick={close}>
          Trek home
        </Link>
        {exploreSections.map((section) => (
          <Link
            key={section.slug}
            href={section.href}
            aria-current={pathname === section.href ? "page" : undefined}
            onClick={close}
          >
            {section.short}
          </Link>
        ))}
        <Link href="/#itinerary" onClick={close}>
          Itinerary
        </Link>
        <Link href="/#map" onClick={close}>
          Map
        </Link>
        <Link
          className="nav-portal"
          href="/organizers"
          aria-current={pathname === "/organizers" ? "page" : undefined}
          onClick={close}
        >
          <LockKeyhole size={14} /> Organizer portal <ArrowUpRight size={14} />
        </Link>
      </nav>
    </header>
  );
}
