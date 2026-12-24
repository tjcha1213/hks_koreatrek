"use client";
import { useT } from "@/components/language-provider";
import type { ExploreSlug } from "@/content/explore";
const sources: Record<ExploreSlug, Array<[string, string]>> = {
  people: [
    ["Kim Hyun-gyeom · PanStar", "https://www.panstar.co.kr/en/about/ceo"],
    [
      "Park Young-sun · The Rockefeller Foundation",
      "https://www.rockefellerfoundation.org/profiles/young-sun-park/",
    ],
    [
      "Park Soo-Young · NamuWiki",
      "https://en.namu.wiki/w/%EB%B0%95%EC%88%98%EC%98%81",
    ],
  ],
  places: [
    [
      "PanStar Northern Sea Route · Korea Policy Briefing",
      "https://www.korea.kr/news/policyNewsView.do?newsId=148973697",
    ],
    [
      "Gyeongbokgung · Visit Seoul",
      "https://english.visitseoul.net/PalaceArea/Gyeongbokgung/ENP000072",
    ],
    [
      "Changdeokgung · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=94399",
    ],
    [
      "Seodaemun Prison History Hall · Visit Seoul",
      "https://english.visitseoul.net/MapoArea/Seodaemun-Prison-History-Hall/ENP001831",
    ],
    [
      "Haedong Yonggungsa · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=108618",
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
      "Bukchon Hanok Village · VISITKOREA",
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?menuSn=219&page=1&sContsTtl=&sort=regDt&vcontsId=97932",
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
      "Tosokchon Samgyetang · NamuWiki",
      "https://namu.wiki/w/%ED%86%A0%EC%86%8D%EC%B4%8C%EC%82%BC%EA%B3%84%ED%83%95",
    ],
    [
      "Tosokchon Samgyetang · Visit Seoul",
      "https://korean.visitseoul.net/restaurants/TosokchonSamgyetang/KOPywjsmm",
    ],
    ["Haebangchon · Wikipedia", "https://en.wikipedia.org/wiki/Haebangchon"],
    [
      "Shinheung Market · Visit Seoul",
      "https://english.visitseoul.net/area/Haebangchon-Shinheung-Market/ENP037951",
    ],
    [
      "PanStar locations · PanStar",
      "https://www.panstar.co.kr/en/about/location",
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
