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

// Cloudflare Worker in worker/: relays UPCitemdb (which blocks browsers) and caches answers.
const BARCODE_API = 'https://cinetheque-barcode.WORKERS_SUBDOMAIN.workers.dev';

/** Product title for an EAN/UPC, or null when unknown or unreachable. */
export async function lookupBarcode(code: string): Promise<string | null> {
  try {
    const res = await fetch(`${BARCODE_API}/?code=${encodeURIComponent(code)}`);
    if (!res.ok) return null;
    const data: { title?: string | null } = await res.json();
    return data.title ?? null;
  } catch {
    return null;
  }
}
