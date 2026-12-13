"use client";
import { useT } from "@/components/language-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Compass, X, ArrowUpRight } from "lucide-react";
import { exploreSections } from "@/content/explore";
const pages = [{ href: "/", short: "Trek home" }, ...exploreSections];
type Stop = {
  id: string;
  label: string;
};
export function NavigationDial() {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false),
    [progress, setProgress] = useState(0),
    [stops, setStops] = useState<Stop[]>([]),
    [active, setActive] = useState("");
  const root = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const page = pathname.startsWith("/organizers")
    ? "Organizer portal"
    : (pages.find((p) => p.href === pathname)?.short ?? "Korea Trek");
  useEffect(() => {
    setOpen(false);
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main section"),
    ).filter((s) =>
      s.querySelector(":scope > h2, :scope > .section-heading h2"),
    );
    const entries = sections.map((section, i) => {
      const label =
        section.querySelector("h2")?.textContent?.replace(/\.$/, "") ??
        "Section";
      if (!section.id) section.id = `page-section-${i + 1}`;
      return { id: section.id, label };
    });
    setStops(entries);
    let frame = 0;
    function update() {
      frame = 0;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(
        height > 0
          ? Math.min(100, Math.max(0, (window.scrollY / height) * 100))
          : 0,
      );
      let id = "";
      for (const section of sections) {
        if (
          section.getBoundingClientRect().top <=
          (document.querySelector(".site-header")?.getBoundingClientRect()
            .height ?? 106) +
            2
        )
          id = section.id;
      }
      setActive(id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("trek:navigated", schedule);
    const resize = new ResizeObserver(schedule);
    if (document.querySelector("main"))
      resize.observe(document.querySelector("main")!);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("trek:navigated", schedule);
    };
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLAnchorElement>(
        ".dial-pages a[aria-current], .dial-pages a",
      )
      ?.focus({ preventScroll: true });
    function click(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", click);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const section = stops.find((s) => s.id === active)?.label;
  const theme = exploreSections.find((item) => item.href === pathname)?.slug;
  return (
    <div
      className={`navigation-dial${theme ? ` theme-${theme}` : " dial-neutral"}`}
      ref={root}
    >
      {open && (
        <nav
          id="dial-navigation"
          className="dial-panel"
          aria-label={t("Trek navigation dial")}
        >
          <div className="dial-panel-heading">
            <div>
              <span className="eyebrow">{t("YOU ARE HERE")}</span>
              <strong>{t(page)}</strong>
            </div>
            <button
              aria-label={t("Close navigation dial")}
              onClick={() => {
                setOpen(false);
                toggle.current?.focus({ preventScroll: true });
              }}
            >
              <X size={20} />
            </button>
          </div>
          <div className="dial-pages">
            {pages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                aria-current={pathname === p.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {t(p.short)}
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
          {stops.length > 0 && (
            <div className="dial-stops">
              <span className="eyebrow">{t("ON THIS PAGE")}</span>
              <Link href={pathname} onClick={() => setOpen(false)}>
                {t("↑ Start of this page")}
              </Link>
              {stops.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {t(s.label)}
                </a>
              ))}
            </div>
          )}
          <div className="dial-shortcuts">
            <Link href="/#map" onClick={() => setOpen(false)}>
              {t("Interactive map")}
            </Link>
            <Link href="/#itinerary" onClick={() => setOpen(false)}>
              {t("Daily itinerary")}
            </Link>
          </div>
        </nav>
      )}
      <button
        ref={toggle}
        className="dial-toggle"
        aria-expanded={open}
        aria-controls="dial-navigation"
        aria-label={t(
          `${open ? "Close" : "Open"} navigation dial. Current page: ${page}${section ? ". Section: " + section : ""}`,
        )}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="dial-ring"
          style={{ "--dial-progress": `${progress}%` } as CSSProperties}
        >
          <span>{open ? <X size={23} /> : <Compass size={26} />}</span>
        </span>
        <span className="dial-location">
          <small>{t(open ? "CLOSE NAVIGATION" : "NAVIGATE ↗")}</small>
          <strong>{t(page)}</strong>
          {section && <span>{t(section)}</span>}
        </span>
      </button>
    </div>
  );
}
