// Physical (DVD / Blu-ray / 4K) releases, read from TMDB release dates (type 5 = physical).
export type Format = '4K' | 'Blu-ray' | 'DVD';
type ReleaseDate = { type: number; release_date: string; note: string };
export type ReleaseDates = { results: { iso_3166_1: string; release_dates: ReleaseDate[] }[] };
export type PhysicalRelease = { date: string; formats: Format[]; formatsFromAbroad: boolean };

const COUNTRY = 'FR';
const PHYSICAL = 5;
const ORDER: Format[] = ['4K', 'Blu-ray', 'DVD'];

/** "4K Ultra HD / Blu-ray / DVD" -> ['4K', 'Blu-ray', 'DVD']; "4K UHD Blu-ray" -> ['4K']. */
export function parseFormats(note: string): Format[] {
  const found = new Set<Format>();
  for (const part of note.toLowerCase().split(/[/,+&|]| et | and /)) {
    if (/4k|uhd|ultra hd/.test(part)) found.add('4K');
    else if (/blu-?ray|\bbd\b/.test(part)) found.add('Blu-ray');
    else if (/dvd/.test(part)) found.add('DVD');
  }
  return ORDER.filter((f) => found.has(f));
}

const physicalIn = (data: ReleaseDates, country: string) =>
  data.results.find((r) => r.iso_3166_1 === country)?.release_dates.filter((r) => r.type === PHYSICAL) ?? [];

/** Formats announced elsewhere, used when the French entry does not say. */
function formatsAbroad(data: ReleaseDates): Format[] {
  const all = data.results.filter((r) => r.iso_3166_1 !== COUNTRY).flatMap((r) => physicalIn(data, r.iso_3166_1));
  return all.map((r) => parseFormats(r.note)).sort((a, b) => b.length - a.length)[0] ?? [];
}

/** French physical releases, oldest first. */
export function frenchPhysicalReleases(data: ReleaseDates): PhysicalRelease[] {
  const abroad = formatsAbroad(data);
  return physicalIn(data, COUNTRY)
    .map((r) => {
      const formats = parseFormats(r.note);
      return formats.length
        ? { date: r.release_date.slice(0, 10), formats, formatsFromAbroad: false }
        : { date: r.release_date.slice(0, 10), formats: abroad, formatsFromAbroad: abroad.length > 0 };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "2026-12-02" -> "Mercredi 2 décembre", read as a local calendar day. */
export function formatDay(isoDate: string, withYear = false) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const day = new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(withYear && { year: 'numeric' }),
  });
  return day.charAt(0).toUpperCase() + day.slice(1);
}

export const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
