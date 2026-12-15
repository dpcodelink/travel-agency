export interface NumericRange {
  min?: number;
  max?: number;
}

export const DURATION_BOUNDS: Record<string, NumericRange> = {
  "5 – 7 Days": { min: 5, max: 7 },
  "8 – 12 Days": { min: 8, max: 12 },
  "14+ Days": { min: 14 },
};

export const BUDGET_BOUNDS: Record<string, NumericRange> = {
  "2000-3500": { min: 2000, max: 3500 },
  "3500-6000": { min: 3500, max: 6000 },
  "6000+": { min: 6000 },
};

export function matchPresetKey(
  presets: Record<string, NumericRange>,
  minStr: string,
  maxStr: string,
): string | null {
  const minVal = minStr ? Number(minStr) : undefined;
  const maxVal = maxStr ? Number(maxStr) : undefined;
  return (
    Object.entries(presets).find(
      ([, b]) => b.min === minVal && b.max === maxVal,
    )?.[0] ?? null
  );
}

export function setRangeParams(
  params: URLSearchParams,
  minKey: string,
  maxKey: string,
  range?: NumericRange,
) {
  if (range?.min !== undefined) params.set(minKey, String(range.min));
  if (range?.max !== undefined) params.set(maxKey, String(range.max));
}
