const PACKAGING = /(?<![A-Za-zÀ-ÿ0-9])(dvd|blu-?ray|4k|uhd|ultra hd|hd|steelbook|digibook|combo|coffret|box set|collector'?s?|[ée]dition|widescreen|full ?screen|vf|vost(fr)?|region \d|zone \d|digital|import)(?![A-Za-zÀ-ÿ0-9])/gi;

/** "Batman & Robin (Blu-ray)(1997)" -> "Batman & Robin" */
export function cleanTitle(raw: string) {
  return raw
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(PACKAGING, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–:|,+]+|[\s\-–:|,+]+$/g, '')
    .trim();
}

/** Product title for an EAN/UPC, or null when unknown or unreachable. */
export async function lookupBarcode(code: string): Promise<string | null> {
  try {
    // ponytail: UPCitemdb free tier (100 lookups/day, no CORS on web); swap for a keyed DB behind a proxy if it falls short.
    const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`);
    if (!res.ok) return null;
    const data: { items?: { title?: string }[] } = await res.json();
    return data.items?.[0]?.title ?? null;
  } catch {
    return null;
  }
}
