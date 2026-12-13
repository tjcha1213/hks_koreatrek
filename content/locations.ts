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
// Location coordinates identify public places, not booked meeting points.
// Visit dates are from the draft January plan. No visit is marked confirmed.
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
      "Hanbok experience and palace visit in the draft opening-day program.",
    source: "https://www.coordmap.com/attractions/gyeongbokgung-palace",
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
      "Time in Gangnam and the COEX area after the planned policy and business conversations.",
    source: "https://mapcarta.com/fr/W74013220",
  },
  {
    id: "war-memorial",
    name: "War Memorial of Korea",
    korean: "전쟁기념관",
    city: "Seoul area",
    coordinates: [37.5363, 126.97705],
    days: ["2027-01-05"],
    category: "History",
    description: "A planned morning visit before the Hanwha and Paju program.",
    source: "https://mapcarta.com/W229891123",
  },
  {
    id: "imjingak",
    name: "Paju / DMZ · Imjingak reference",
    korean: "임진각",
    city: "Paju",
    coordinates: [37.8896, 126.7401],
    days: ["2027-01-05"],
    category: "History",
    description:
      "A public reference point for the planned Paju / DMZ afternoon.",
    pinNote:
      "Reference pin only. The exact DMZ itinerary and meeting point require organizer confirmation.",
    source: "https://en.wikipedia.org/wiki/Imjingak",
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
      "A planned industry visit in Suwon, outside Seoul. Access and timing remain subject to confirmation.",
    source: "https://mapcarta.com/W775861421",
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
      "Explore the Haeundae area after the group arrives in Busan. This pin does not identify the hotel.",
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
    description: "A coastal walk in the draft Busan morning program.",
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
    description: "A planned memorial visit during the Busan history program.",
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
    description: "An afternoon market stop in the draft Busan program.",
    source: "https://www.latlong.net/location/black-panther-locations-272",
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
      "Planned temple stay from January 9 to 10, followed by time in Gyeongju and a return to Seoul.",
    source: "https://mapcarta.com/W382655135",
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
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.coordinates.join(","))}`;
}
export function locationDates(place: TrekLocation) {
  return place.days.map((d) => `Jan ${Number(d.slice(-2))}`).join("–");
}

export const CITY_COLORS: Record<
  TrekLocation["city"],
  { color: string; tint: string }
> = {
  "Seoul area": { color: "#b4233c", tint: "#fff0f2" },
  Paju: { color: "#7441b7", tint: "#f4edff" },
  Busan: { color: "#1663c7", tint: "#edf4ff" },
  Gyeongju: { color: "#b15c00", tint: "#fff3e2" },
};
