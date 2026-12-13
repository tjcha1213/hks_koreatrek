import { getTranslator } from "@/lib/i18n-server";
import type { Metadata } from "next";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return {
    title: t("Things you will taste | HKS Korea Trek"),
  };
}
export default function PageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
