import { LanguageProvider } from "@/components/language-provider";
import { getLanguage } from "@/lib/i18n-server";
import { NavigationController } from "@/components/navigation-controller";
import { NavigationDial } from "@/components/navigation-dial";
import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
export const metadata: Metadata = {
  title: "Korea Trek | HKS",
  description:
    "The participant and organizer hub for the Harvard Kennedy School Korea Trek.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, catalog } = await getLanguage();
  return (
    <html lang={locale} dir={locale === "he" ? "rtl" : "ltr"}>
      <body>
        <LanguageProvider locale={locale} catalog={catalog}>
          {children}
          <NavigationController />
          <NavigationDial />
        </LanguageProvider>
      </body>
    </html>
  );
}
