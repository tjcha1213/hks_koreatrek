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
    date: "2027-01-02",
    title: "Arrival in Korea",
    points: [seoul],
    note: "Arrive in Korea and check in at the group hotel. The Seoul point is a city reference; follow the organizing team’s airport and hotel instructions.",
  },
  {
    date: "2027-01-03",
    title: "Royal Seoul & modern memory",
    points: [stop("gyeongbokgung"), stop("bukchon"), stop("seodaemun-prison")],
    note: "Gyeongbokgung → Bukchon cultural walk → Seodaemun Prison History Hall. Follow the team’s instructions for the day’s meeting points and transport.",
  },
  {
    date: "2027-01-04",
    title: "Policy & palace heritage",
    points: [stop("changdeokgung")],
    note: "Park Jin conversation → Tosokchon Samgyetang lunch → Changdeokgung → dinner at 탉 in Gangnam. The palace is mapped; follow team instructions for the conversation and meal venues.",
  },
  {
    date: "2027-01-05",
    title: "History, industry & the DMZ",
    points: [stop("war-memorial"), stop("imjingak")],
    note: "War Memorial → Hanwha Aerospace → Paju / DMZ. Imjingak is an area reference; the company venue and DMZ meeting point follow team instructions.",
  },
  {
    date: "2027-01-06",
    title: "Innovation & HKS connections",
    points: [seoul, stop("samsung")],
    note: "Seoul → Samsung Innovation Museum in Suwon → Naver AI → Park Young-sun → tentative HKS Alumni dinner. Only the city reference and museum are plotted; follow team instructions for subsequent venues.",
  },
  {
    date: "2027-01-07",
    title: "Seoul to Busan & Panstar",
    points: [seoul, stop("panstar")],
    note: "Travel south to Busan, visit Panstar, and continue the company program over dinner. The Seoul point is a city reference, not a departure address.",
  },
  {
    date: "2027-01-08",
    title: "Busan: coast, remembrance & markets",
    points: [
      stop("haedong-yonggungsa"),
      stop("dongbaekseom"),
      stop("forced-mobilization"),
      stop("un-cemetery"),
      stop("gukje"),
      stop("jagalchi"),
    ],
    note: "Haedong Yonggungsa sunrise → Dongbaekseom → Park Soo-Young conversation → Forced Mobilization Museum → UN Memorial Cemetery → Gukje and Jagalchi markets. Follow team instructions for the conversation venue.",
  },
  {
    date: "2027-01-09",
    title: "Busan to Bulguksa",
    points: [busan, stop("bulguksa")],
    note: "Travel from Busan to Gyeongju for the Bulguksa temple stay. The Busan point represents the city, not the bus pickup location.",
  },
  {
    date: "2027-01-10",
    title: "Return to Seoul & farewell",
    points: [stop("bulguksa"), gyeongju, seoul],
    note: "Complete the temple stay, return to Seoul, and gather for a wrap-up dinner at Shinheung Market in Haebangchon. City reference points show the direction of travel; follow the group’s pickup and venue instructions.",
  },
  {
    date: "2027-01-11",
    title: "Trek concludes",
    points: [seoul],
    note: "The trek schedule concludes after morning checkout in Seoul. No onward-travel or airport-transfer route is plotted.",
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
