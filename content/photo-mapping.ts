import type { PhotoKey } from "@/components/card-photo";
export const sectionPhotos: Record<string, PhotoKey> = {
  people: "alumni",
  places: "gyeongbokgung",
  "things-to-do": "hanbok",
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
  coex: "coex",
  "war-memorial": "war-memorial",
  imjingak: "paju",
  samsung: "samsung",
  haeundae: "haeundae",
  dongbaekseom: "dongbaekseom",
  "un-cemetery": "un-cemetery",
  jagalchi: "jagalchi",
  bulguksa: "bulguksa",
};
export const activityPhotos: PhotoKey[] = [
  "hanbok",
  "war-memorial",
  "samsung",
  "dongbaekseom",
  "jagalchi",
  "bulguksa",
  "market",
];
export const foodPhotos: PhotoKey[] = [
  "samgyetang",
  "tea",
  "drinks",
  "dinner",
  "seafood",
  "market",
];
export const peoplePhotos: Record<string, PhotoKey> = {
  "Park Jin": "park-jin",
  "Jong-Ha Yoon": "yoon",
  "Park Young-sun": "park-young-sun",
  "HKS alumni in Korea": "alumni",
};
export const organizerPhotos: Record<string, PhotoKey> = {
  "Yohan Jo": "yohan",
  "Taejun (TJ) Cha": "tj",
  "Hyeji Kim": "hyeji",
  "Jiwon Hwang": "jiwon",
};
export const institutionPhotos: Record<string, PhotoKey> = {
  Hanwha: "hanwha",
  "Samsung Innovation Museum": "samsung",
  "Naver AI": "naver",
};
