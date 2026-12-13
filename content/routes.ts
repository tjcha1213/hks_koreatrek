import { locations, type TrekLocation } from "./locations";
export type RoutePoint = {
  id: string;
  name: string;
  coordinates: [number, number];
  city: TrekLocation["city"];
  locationId?: string;
  reference?: boolean;
  source?: string;
};
export type DayRoute = {
  date: string;
  title: string;
  points: RoutePoint[];
  note: string;
};
function stop(id: string): RoutePoint {
  const p = locations.find((p) => p.id === id)!;
  return {
    id: p.id,
    name: p.name,
    coordinates: p.coordinates,
    city: p.city,
    locationId: id,
    reference: id === "imjingak",
    source: p.source,
  };
}
const seoul: RoutePoint = {
  id: "seoul-transfer",
  name: "Seoul · city reference",
  coordinates: [37.5665, 126.978],
  city: "Seoul area",
  reference: true,
};
const busan: RoutePoint = {
  id: "busan-transfer",
  name: "Busan · city reference",
  coordinates: [35.15765, 129.16215],
  city: "Busan",
  reference: true,
};
const gyeongju: RoutePoint = {
  id: "gyeongju-transfer",
  name: "Gyeongju · city reference",
  coordinates: [35.8393, 129.2117],
  city: "Gyeongju",
  reference: true,
};
export const dailyRoutes: DayRoute[] = [
  {
    date: "2027-01-03",
    title: "Palaces & Korean culture",
    points: [stop("gyeongbokgung")],
    note: "Hanbok and Gyeongbokgung, followed by the liquor gallery and Osulloc. Gallery and tea-venue meeting points come from the team.",
  },
  {
    date: "2027-01-04",
    title: "Conversations & Gangnam",
    points: [
      {
        id: "tosokchon",
        name: "Tosokchon Samgyetang",
        coordinates: [37.57768, 126.97156],
        city: "Seoul area",
        source: "https://mapcarta.com/ko/W305674051",
      },
      stop("coex"),
    ],
    note: "Park Jin → Tosokchon lunch → Jong-Ha Yoon / MBK → Gangnam & COEX → group dinner. Tosokchon and COEX are mapped; use team instructions for the meeting and dinner venues.",
  },
  {
    date: "2027-01-05",
    title: "History, industry & the DMZ",
    points: [stop("war-memorial"), stop("imjingak")],
    note: "War Memorial → Hanwha visit and lunch → Paju / DMZ. Imjingak is an area reference; the Hanwha venue and DMZ meeting point follow team instructions.",
  },
  {
    date: "2027-01-06",
    title: "Innovation & HKS connections",
    points: [seoul, stop("samsung")],
    note: "Seoul → Samsung Innovation Museum in Suwon → Naver AI → Park Young-sun → HKS alumni dinner. Only the city reference and museum are plotted; follow team instructions for subsequent venues.",
  },
  {
    date: "2027-01-07",
    title: "Seoul to the Busan coast",
    points: [seoul, stop("haeundae")],
    note: "Travel south by bus, settle into Busan, and explore Haeundae. The optional Panstar visit follows separate meeting instructions. The Seoul point is a city reference, not a departure address.",
  },
  {
    date: "2027-01-08",
    title: "Busan: coast, remembrance & markets",
    points: [
      stop("dongbaekseom"),
      {
        id: "forced-mobilization",
        name: "National Memorial Museum of Forced Mobilization",
        coordinates: [35.124972, 129.092333],
        city: "Busan",
        source:
          "https://en.wikipedia.org/wiki/National_Memorial_Museum_of_Forced_Mobilization_under_Japanese_Occupation",
      },
      stop("un-cemetery"),
      {
        id: "gukje",
        name: "Gukje Market",
        coordinates: [35.101, 129.028],
        city: "Busan",
        source: "https://en.wikipedia.org/wiki/Gukje_Market",
      },
      stop("jagalchi"),
    ],
    note: "Follow the coast at Dongbaekseom, visit the memorial museum and UN Memorial Cemetery, then explore Gukje and Jagalchi. Optional evening outings are separate from this daytime route.",
  },
  {
    date: "2027-01-09",
    title: "Busan to Bulguksa",
    points: [busan, stop("bulguksa")],
    note: "Travel from Busan to Gyeongju for the Bulguksa temple stay. The Busan point represents the city, not the bus pickup location.",
  },
  {
    date: "2027-01-10",
    title: "Gyeongju & the return to Seoul",
    points: [stop("bulguksa"), gyeongju, seoul],
    note: "Continue the temple experience, explore Gyeongju, and return to Seoul. City reference points show the direction of travel; follow the group’s pickup and hotel instructions.",
  },
  {
    date: "2027-01-11",
    title: "Farewell from Seoul",
    points: [seoul],
    note: "Individual departures from Seoul. No shared sightseeing or airport-transfer route is plotted.",
  },
];
export function routeFrame(points: RoutePoint[], progress: number) {
  if (!points.length)
    return { index: 0, cursor: null, path: [] as [number, number][] };
  const clamped = Math.min(points.length - 1, Math.max(0, progress));
  const index = Math.floor(clamped),
    fraction = clamped - index;
  const start = points[index].coordinates,
    end = points[Math.min(index + 1, points.length - 1)].coordinates;
  const cursor: [number, number] = [
    start[0] + (end[0] - start[0]) * fraction,
    start[1] + (end[1] - start[1]) * fraction,
  ];
  return {
    index,
    cursor,
    path: [...points.slice(0, index + 1).map((p) => p.coordinates), cursor],
  };
}
