import type { CSSProperties } from "react";

// Square viewports selected from the original photos. Applied only in portrait cards.
// [source width, source height, crop left, crop top, crop side]
const portraitCrops: Record<string, [number, number, number, number, number]> =
  {
    yohan: [1365, 2048, 410, 550, 620],
    tj: [1095, 1207, 0, 0, 1095],
    hyeji: [1536, 2048, 320, 1020, 900],
    jiwon: [657, 877, 120, 390, 350],
    "park-jin": [1403, 2105, 0, 150, 1403],
    "park-soo-young": [623, 623, 0, 0, 623],
    "park-young-sun": [1800, 1800, 0, 0, 1800],
    "kim-hyun-gyeom": [1800, 1800, 0, 0, 1800],
    ban: [590, 418, 172, 0, 418],
    lee: [1092, 832, 260, 0, 832],
  };
export function portraitStyle(photo: string): CSSProperties | undefined {
  const crop = portraitCrops[photo];
  if (!crop) return undefined;
  const [width, height, left, top, side] = crop;
  return {
    position: "absolute",
    width: `${(width / side) * 100}%`,
    height: `${(height / side) * 100}%`,
    left: `${(-left / side) * 100}%`,
    top: `${(-top / side) * 100}%`,
    right: "auto",
    bottom: "auto",
    maxWidth: "none",
  };
}

export function portraitDimensions(photo: string) {
  const crop = portraitCrops[photo];
  return crop
    ? { width: crop[0], height: crop[1] }
    : { width: 1000, height: 1000 };
}
