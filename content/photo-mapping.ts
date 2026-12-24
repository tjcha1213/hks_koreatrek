import type { PhotoKey } from "@/components/card-photo";
export const sectionPhotos: Record<string, PhotoKey> = {
  people: "alumni",
  places: "gyeongbokgung",
  "things-to-do": "gyeongbokgung",
  food: "dinner",
};
export const cityPhotos: Record<string, PhotoKey> = {
  Seoul: "seoul",
  Paju: "paju",
  Busan: "busan",
  Gyeongju: "gyeongju",
};
export const locationPhotos: Record<string, PhotoKey> = {
  gyeongbokgung: "gyeongbokgung",
  bukchon: "gyeongbokgung",
  "seodaemun-prison": "war-memorial",
  changdeokgung: "gyeongbokgung",
  "war-memorial": "war-memorial",
  imjingak: "paju",
  samsung: "samsung",
  panstar: "busan",
  "haedong-yonggungsa": "busan",
  dongbaekseom: "dongbaekseom",
  "forced-mobilization": "war-memorial",
  "un-cemetery": "un-cemetery",
  gukje: "market",
  jagalchi: "jagalchi",
  bulguksa: "bulguksa",
};
export const activityPhotos: PhotoKey[] = [
  "gyeongbokgung",
  "war-memorial",
  "samsung",
  "dongbaekseom",
  "jagalchi",
  "bulguksa",
  "market",
];
export const foodPhotos: PhotoKey[] = ["dinner", "busan", "seafood", "market"];
export const peoplePhotos: Partial<Record<string, PhotoKey>> = {
  "Park Jin": "park-jin",
  "Park Young-sun": "park-young-sun",
  "HKS Alumni in Korea": "alumni",
};
export const organizerPhotos: Record<string, PhotoKey> = {
  "Yohan Jo": "yohan",
  "Taejun (TJ) Cha": "tj",
  "Hyeji Kim": "hyeji",
  "Jiwon Hwang": "jiwon",
};
export const institutionPhotos: Record<string, PhotoKey> = {
  "Hanwha Aerospace": "hanwha",
  "Samsung Innovation Museum": "samsung",
  "Naver AI": "naver",
  Panstar: "busan",
};
