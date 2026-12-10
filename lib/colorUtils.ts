const SAFE_CSS_COLOR_RE =
  /^(#[0-9a-fA-F]{3,8}|(?:rgb|hsl)a?\([\d\s.,%/+-]+\)|[a-zA-Z]{3,20})$/;

export function sanitizeCssColor(val: unknown, fallback = "#18181b"): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  return SAFE_CSS_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

export function hexToRgb(hex: string): [number, number, number] | null {
  if (typeof hex !== "string") return null;
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const expanded = hex
    .trim()
    .replace(shorthandRegex, (_, r: string, g: string, b: string) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(expanded);
  return result
    ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16),
      ]
    : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    ((1 << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b))
      .toString(16)
      .slice(1)
  );
}

export function mixColors(
  color1: [number, number, number],
  color2: [number, number, number],
  weight: number,
): [number, number, number] {
  const w1 = weight / 100;
  const w2 = 1 - w1;
  return [
    Math.round(color1[0] * w1 + color2[0] * w2),
    Math.round(color1[1] * w1 + color2[1] * w2),
    Math.round(color1[2] * w1 + color2[2] * w2),
  ];
}

export function generateShades(baseHex: string) {
  const baseRgb = hexToRgb(baseHex) || [24, 24, 27];
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [0, 0, 0];

  return {
    50: rgbToHex(...mixColors(baseRgb, white, 10)),
    100: rgbToHex(...mixColors(baseRgb, white, 20)),
    200: rgbToHex(...mixColors(baseRgb, white, 40)),
    300: rgbToHex(...mixColors(baseRgb, white, 60)),
    400: rgbToHex(...mixColors(baseRgb, white, 80)),
    500: rgbToHex(...baseRgb),
    600: rgbToHex(...mixColors(baseRgb, black, 80)),
    700: rgbToHex(...mixColors(baseRgb, black, 60)),
    800: rgbToHex(...mixColors(baseRgb, black, 40)),
    900: rgbToHex(...mixColors(baseRgb, black, 20)),
    950: rgbToHex(...mixColors(baseRgb, black, 10)),
  };
}
