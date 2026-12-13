"use client";
import { Languages } from "lucide-react";
import { languages, localeCookie, validLocale } from "@/lib/i18n";
import { useLanguage } from "./language-provider";
export function LanguageSelector() {
  const { locale, t } = useLanguage();
  return (
    <label
      className="language-selector"
      title={t(locale === "en" ? "Choose language" : "Automatic translations")}
    >
      <Languages size={17} aria-hidden="true" />
      <span className="sr-only">{t("Choose language")}</span>
      <select
        aria-label={t("Choose language")}
        value={locale}
        onChange={(event) => {
          const next = validLocale(event.target.value);
          document.cookie = `${localeCookie}=${encodeURIComponent(next)}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
          // Reload the current URL so server-rendered organizer labels and client UI
          // always agree, retaining the current path, query string and anchor.
          location.reload();
        }}
      >
        {languages.map((language) => (
          <option
            key={language.code}
            value={language.code}
            lang={language.code}
            dir="auto"
          >
            {language.native}
            {language.code === "he" ? " · Israel" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
