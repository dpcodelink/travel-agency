export interface FontPairing {
  id: string;
  name: string;
  subtitle: string;
  headingFont: string;
  bodyFont: string;
  description: string;
}

export const fontPairings: FontPairing[] = [
  {
    id: "editorial",
    name: "Default (Atlas Editorial)",
    subtitle: "Plus Jakarta Sans + Inter",
    headingFont: "var(--font-plus-jakarta), sans-serif",
    bodyFont: "var(--font-inter), sans-serif",
    description: "Signature crisp travel magazine display & clean body",
  },
  {
    id: "monograph",
    name: "Voyage Monograph",
    subtitle: "Cormorant Garamond + Plus Jakarta",
    headingFont: "var(--font-cormorant), serif",
    bodyFont: "var(--font-plus-jakarta), sans-serif",
    description: "Refined boutique hotel & coastal journal serif",
  },
  {
    id: "heritage",
    name: "Grand Tour Serif",
    subtitle: "Playfair Display + Inter",
    headingFont: "var(--font-playfair), serif",
    bodyFont: "var(--font-inter), sans-serif",
    description: "Classic luxury itinerary & cultural concierge tone",
  },
  {
    id: "modern",
    name: "Nordic Compass",
    subtitle: "Outfit + Inter",
    headingFont: "var(--font-outfit), sans-serif",
    bodyFont: "var(--font-inter), sans-serif",
    description: "Contemporary expedition & modern adventure aesthetic",
  },
  {
    id: "atelier",
    name: "Resort Classic",
    subtitle: "Playfair Display + Montserrat",
    headingFont: "var(--font-playfair), serif",
    bodyFont: "var(--font-montserrat), sans-serif",
    description: "Warm villa collection & curated escape pairing",
  },
];

export function getActiveFontPairing(pairingId?: unknown): FontPairing {
  if (typeof pairingId === "string") {
    const found = fontPairings.find((p) => p.id === pairingId);
    if (found) return found;
  }
  return fontPairings[0];
}
