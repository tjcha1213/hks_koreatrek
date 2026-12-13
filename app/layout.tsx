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
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <NavigationController />
        <NavigationDial />
      </body>
    </html>
  );
}
