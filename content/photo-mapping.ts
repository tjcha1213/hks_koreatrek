import type { PhotoKey } from "@/components/card-photo";
export const sectionPhotos: Record<string, PhotoKey> = {
  people: "alumni",
  places: "bukchon",
  "things-to-do": "haedong-yonggungsa",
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
  bukchon: "bukchon",
  "seodaemun-prison": "seodaemun-prison",
  changdeokgung: "changdeokgung",
  "war-memorial": "war-memorial",
  imjingak: "paju",
  samsung: "samsung",
  panstar: "panstar",
  "haedong-yonggungsa": "haedong-yonggungsa",
  dongbaekseom: "dongbaekseom",
  "forced-mobilization": "forced-mobilization",
  "un-cemetery": "un-cemetery",
  gukje: "gukje",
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
export const foodPhotos: PhotoKey[] = [
  "tosokchon",
  "dinner",
  "panstar-cruise",
  "seafood",
  "market",
  "shinheung-market",
];
export const peoplePhotos: Partial<Record<string, PhotoKey>> = {
  "Park Jin": "park-jin",
  "Park Young-sun": "park-young-sun",
  "HKS Alumni in Korea": "alumni",
  "Kim Hyun-gyeom": "kim-hyun-gyeom",
  "Park Soo-Young": "park-soo-young",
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
  PanStar: "panstar-company",
};
