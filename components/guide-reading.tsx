"use client";
import { useT } from "@/components/language-provider";
import type { ExploreSlug } from "@/content/explore";
const sources: Record<ExploreSlug, Array<[string, string]>> = {
  people: [
    [
      "Jong-Ha Yoon · MBK Partners",
      "https://www.mbkpartners.com/category/team/",
    ],
    [
      "Park Young-sun · The Rockefeller Foundation",
      "https://www.rockefellerfoundation.org/profiles/young-sun-park/",
    ],
  ],
  places: [
    [
      "Gyeongbokgung · Visit Seoul",
      "https://english.visitseoul.net/PalaceArea/Gyeongbokgung/ENP000072",
    ],
    [
      "Starfield Library · Visit Seoul",
      "https://english.visitseoul.net/area/Starfield-Library/ENP026558",
    ],
    [
      "War Memorial of Korea · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=111400",
    ],
    [
      "Jagalchi Market · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=69318",
    ],
    [
      "Bulguksa · UNESCO World Heritage Centre",
      "https://whc.unesco.org/pg.cfm?cid=31&id_site=736",
    ],
  ],
  "things-to-do": [
    [
      "Hanbok and the royal palaces · Visit Seoul",
      "https://english.visitseoul.net/tours/wearhanbokvisitpalaces/ENN015747",
    ],
    [
      "Samsung Innovation Museum · Samsung Newsroom",
      "https://news.samsung.com/global/learning-about-the-history-of-the-electronics-industry-with-samsung-innovation-museums-online-programs",
    ],
    [
      "Gukje Market · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?menuSn=459&vcontsId=96189",
    ],
    [
      "Bulguksa · UNESCO World Heritage Centre",
      "https://whc.unesco.org/pg.cfm?cid=31&id_site=736",
    ],
  ],
  food: [
    [
      "Tosokchon · Visit Seoul",
      "https://english.visitseoul.net/area/TosokchonSamgyetang/ENPywjsmm",
    ],
    [
      "Samgyetang and Korean food traditions · Visit Seoul",
      "https://english.visitseoul.net/editorspicks/2026-seoulfood/ENNxh7mcn",
    ],
    [
      "Makgeolli · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=231646",
    ],
    [
      "Busan markets and local flavors · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?menuSn=607&vcontsId=222586",
    ],
  ],
};
export function GuideReading({ section }: { section: ExploreSlug }) {
  const t = useT();
  return (
    <details className="guide-reading">
      <summary>
        {t("Discover more · destination guides & profiles ")}
        <span>{t("+")}</span>
      </summary>
      <ul>
        {sources[section].map(([name, href]) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noreferrer">
              {t(name)}
              {t(" ↗")}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
