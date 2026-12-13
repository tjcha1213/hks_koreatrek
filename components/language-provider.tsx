"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createTranslator, type Catalog, type Locale } from "@/lib/i18n";
const LanguageContext = createContext({
  locale: "en" as Locale,
  t: createTranslator(),
});
export function LanguageProvider({
  locale,
  catalog,
  children,
}: {
  locale: Locale;
  catalog: Catalog;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ locale, t: createTranslator(catalog) }),
    [locale, catalog],
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
export const useLanguage = () => useContext(LanguageContext);
export const useT = () => useLanguage().t;
