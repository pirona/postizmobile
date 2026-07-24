export type RatioProfile = "post" | "story";

// Instagram's publicly documented safe ranges (feed: 4:5 portrait .. 1.91:1 landscape,
// stories/reels: ~9:16). Kept as isolated constants so they're easy to retune if a post
// is still rejected or a warning fires when it shouldn't.
export const INSTAGRAM_RATIO_BOUNDS: Record<RatioProfile, { min: number; max: number }> = {
  post: { min: 4 / 5, max: 1.91 },
  story: { min: 0.5, max: 0.6 },
};

export function isRatioSafeForInstagram(
  width: number | undefined,
  height: number | undefined,
  profile: RatioProfile
): boolean {
  if (!width || !height) return true;
  const ratio = width / height;
  const { min, max } = INSTAGRAM_RATIO_BOUNDS[profile];
  return ratio >= min && ratio <= max;
}

export interface RatioPreset {
  key: string;
  label: string;
  ratio: number;
}

export const RATIO_PRESETS: RatioPreset[] = [
  { key: "square", label: "Square 1:1", ratio: 1 },
  { key: "portrait45", label: "Portrait 4:5", ratio: 4 / 5 },
  { key: "landscape191", label: "Landscape 1.91:1", ratio: 1.91 },
];

export function suggestPreset(width: number, height: number): RatioPreset {
  const ratio = width / height;
  if (ratio < 0.9) return RATIO_PRESETS[1];
  if (ratio > 1.3) return RATIO_PRESETS[2];
  return RATIO_PRESETS[0];
}
