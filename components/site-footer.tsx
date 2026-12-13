"use client";
import { useT } from "@/components/language-provider";
import Link from "next/link";
import { Globe2 } from "lucide-react";
import { exploreSections } from "@/content/explore";
export function SiteFooter() {
  const t = useT();
  return (
    <footer className="site-footer">
      <div>
        <Link className="brand" href="/">
          <Globe2 size={22} />
          <span>
            {t("HKS ")}
            <b>{t("KOREA TREK")}</b>
          </span>
        </Link>
        <p>
          {t("A student-led trek. Not an official Harvard University website.")}
        </p>
      </div>
      <nav aria-label={t("Footer navigation")}>
        {exploreSections.map((section) => (
          <Link key={section.slug} href={section.href}>
            {t(section.short)}
          </Link>
        ))}
        <Link href="/#contacts">{t("Contact the team")}</Link>
      </nav>
      <a href="#">{t("Back to top ↑")}</a>
    </footer>
  );
}
