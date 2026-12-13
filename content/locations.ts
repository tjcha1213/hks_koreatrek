export type TrekLocation = {
  id: string;
  name: string;
  korean: string;
  city: "Seoul area" | "Paju" | "Busan" | "Gyeongju";
  coordinates: [number, number];
  days: string[];
  category: "Culture" | "History" | "Industry" | "Nature";
  description: string;
  pinNote?: string;
  source: string;
};
// Map pins identify public destinations; group meeting instructions are shared separately.
export const locations: TrekLocation[] = [
  {
    id: "gyeongbokgung",
    name: "Gyeongbokgung Palace",
    korean: "경복궁",
    city: "Seoul area",
    coordinates: [37.5796, 126.977],
    days: ["2027-01-03"],
    category: "Culture",
    description:
      "Enter the royal heart of Seoul at Gyeongbokgung, founded in 1395 as the main palace of the Joseon dynasty. Broad courtyards and ceremonial gates lead toward richly painted halls, with mountains rising behind the roofs. Our hanbok experience brings color and movement to the visit. Look up beneath the eaves, then step back to appreciate the symmetry of the palace grounds.",
    source: "https://english.visitseoul.net/PalaceArea/Gyeongbokgung/ENP000072",
  },
  {
    id: "coex",
    name: "COEX · Gangnam",
    korean: "코엑스",
    city: "Seoul area",
    coordinates: [37.51185, 127.05924],
    days: ["2027-01-04"],
    category: "Culture",
    description:
      "COEX offers a lively contrast to Seoul’s historic neighborhoods: a gathering place for exhibitions, shopping, cafés, and contemporary city life in Gangnam. Inside the mall, Starfield Library’s towering shelves create a striking public reading space. Enjoy the change of scale after the day’s policy and business conversations, and take time to watch the city move around you.",
    source: "https://english.visitseoul.net/area/Starfield-Library/ENP026558",
  },
  {
    id: "war-memorial",
    name: "War Memorial of Korea",
    korean: "전쟁기념관",
    city: "Seoul area",
    coordinates: [37.5363, 126.97705],
    days: ["2027-01-05"],
    category: "History",
    description:
      "The War Memorial of Korea places the peninsula’s military history alongside the experiences of the people who lived through it. Indoor galleries explore the Korean War and its wider context, while the outdoor displays give a sense of the scale of military technology. This visit provides background for our journey toward Paju and invites reflection on the human cost of conflict.",
    source:
      "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=111400",
  },
  {
    id: "imjingak",
    name: "Paju / DMZ · Imjingak",
    korean: "임진각",
    city: "Paju",
    coordinates: [37.8896, 126.7401],
    days: ["2027-01-05"],
    category: "History",
    description:
      "Paju brings the peninsula’s recent history into view through the landscape around the DMZ. Imjingak is a place of remembrance, with monuments and the Freedom Bridge connecting visitors to stories of separation and return. The area offers a thoughtful counterpoint to metropolitan Seoul: take time to consider the lives behind the border’s political significance.",
    pinNote:
      "Reference pin: Imjingak marks the Paju / DMZ area. Follow the organizing team’s directions for the group meeting point.",
    source:
      "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?menuSn=351&vcontsId=107397",
  },
  {
    id: "samsung",
    name: "Samsung Innovation Museum",
    korean: "삼성이노베이션뮤지엄",
    city: "Seoul area",
    coordinates: [37.25771, 127.05564],
    days: ["2027-01-06"],
    category: "Industry",
    description:
      "At Samsung Innovation Museum in Suwon, follow the development of electronics through inventions that changed communication and everyday life. The museum’s story reaches beyond a single company, connecting early electrical discoveries with semiconductors, displays, and mobile devices. It is an opportunity to see familiar technology as the outcome of generations of experimentation.",
    source:
      "https://news.samsung.com/global/learning-about-the-history-of-the-electronics-industry-with-samsung-innovation-museums-online-programs",
  },
  {
    id: "haeundae",
    name: "Haeundae Beach",
    korean: "해운대해수욕장",
    city: "Busan",
    coordinates: [35.15765, 129.16215],
    days: ["2027-01-07"],
    category: "Nature",
    description:
      "Haeundae opens Busan toward the sea. A sweeping beach, waterfront paths, and a dense skyline give the neighborhood its distinctive mix of open space and city energy. Arrive with the group, breathe in the sea air, and enjoy an evening stroll along the shore. In winter, the scene is made for walking, photographs, and a warm drink afterward.",
    source: "https://mapcarta.com/W107531972",
  },
  {
    id: "dongbaekseom",
    name: "Dongbaekseom",
    korean: "동백섬",
    city: "Busan",
    coordinates: [35.15406, 129.15209],
    days: ["2027-01-08"],
    category: "Nature",
    description:
      "Dongbaekseom brings a quieter shoreline within reach of Haeundae. Follow the coastal paths past wooded slopes and rocky edges, with changing views of the water and the buildings across the bay. The walk rewards frequent pauses: a bend in the path can turn a close view of the rocks into a broad panorama of Busan’s coast.",
    source: "https://mapcarta.com/34594598",
  },
  {
    id: "un-cemetery",
    name: "UN Memorial Cemetery",
    korean: "재한유엔기념공원",
    city: "Busan",
    coordinates: [35.12786, 129.09732],
    days: ["2027-01-08"],
    category: "History",
    description:
      "The UN Memorial Cemetery is a place to pause and remember those who died during the Korean War. Carefully maintained grounds and memorial spaces bring an international dimension to Busan’s history. Walk quietly, read the inscriptions, and allow time for reflection; this stop offers a different perspective from the energy of the city’s beaches and markets.",
    source: "https://aroundus.com/p/8337197-united-nations-memorial-cemetery",
  },
  {
    id: "jagalchi",
    name: "Jagalchi Market",
    korean: "자갈치시장",
    city: "Busan",
    coordinates: [35.096695, 129.03035],
    days: ["2027-01-08"],
    category: "Culture",
    description:
      "Jagalchi is one of Korea’s best-known seafood markets, set beside Busan’s working waterfront. Tanks, fish stalls, dried seafood, and the calls of vendors create an unmistakably maritime atmosphere. The market is closely associated with its women vendors, often called Jagalchi ajumeoni. Walk through at an unhurried pace and notice how trade, food, and local identity come together.",
    source:
      "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=69318",
  },
  {
    id: "bulguksa",
    name: "Bulguksa Temple",
    korean: "불국사",
    city: "Gyeongju",
    coordinates: [35.78901, 129.3315],
    days: ["2027-01-09", "2027-01-10"],
    category: "Culture",
    description:
      "Bulguksa stands on the slopes of Mount Tohamsan, carrying the artistic legacy of the Silla kingdom into the present. Its stone terraces, bridges, and wooden halls form part of a UNESCO World Heritage property shared with Seokguram. Look for the distinctive silhouettes of the Dabotap and Seokgatap pagodas, then let the temple stay offer a slower, more reflective chapter of the trek.",
    source: "https://whc.unesco.org/pg.cfm?cid=31&id_site=736",
  },
];
export function filterLocations(city: string, day: string) {
  return locations.filter(
    (p) =>
      (city === "All" || p.city === city) &&
      (day === "All" || p.days.includes(day)),
  );
}
export function mapsLink(place: TrekLocation) {
  return `https://www.google.com/maps/search/?api=1&hl=en&query=${encodeURIComponent(place.coordinates.join(","))}`;
}
export function locationDates(place: TrekLocation) {
  return place.days.map((d) => `Jan ${Number(d.slice(-2))}`).join("–");
}

export const CITY_COLORS: Record<
  TrekLocation["city"],
  { color: string; tint: string }
> = {
  "Seoul area": { color: "#b4233c", tint: "#fff0f2" },
  Paju: { color: "#416239", tint: "#eff3e7" },
  Busan: { color: "#1663c7", tint: "#edf4ff" },
  Gyeongju: { color: "#b15c00", tint: "#fff3e2" },
};
