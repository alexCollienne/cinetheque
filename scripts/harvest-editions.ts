// Builds data/editions.json: physical editions (DVD / Blu-ray / 4K, box sets) per film.
// TMDB id -> Wikidata (AlloCiné id) -> AlloCiné "DVD et Blu-ray" page (Fnac / Amazon offers, max 12 per film) -> large cover.
// Usage: node scripts/harvest-editions.ts 329 330 424 ...   (needs EXPO_PUBLIC_TMDB_KEY)
import { readFileSync, writeFileSync } from 'node:fs';

import { parseFormats, type Format } from '../src/releases.ts';

const UA = 'cinetheque-harvester/0.1 (personal DVD library; github.com/alexCollienne/cinetheque)';
const DB_PATH = 'data/editions.json';
const DELAY_MS = 1500; // be gentle with AlloCiné

type Edition = {
  id: string;
  title: string;
  formats: Format[];
  isBox: boolean;
  cover: string | null;
  ean: string | null;
  shop: string | null;
  shopUrl: string | null;
  price: string | null;
  movies: number[];
};
type Db = { generatedAt: string; movies: Record<string, { title: string; year?: string; allocineId: string | null; editions: string[] }>; editions: Record<string, Edition> };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const decodeOnce = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&');
const decode = (s: string) => decodeOnce(decodeOnce(s)); // AlloCiné sometimes double-encodes

async function text(url: string) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function allocineIds(tmdbIds: number[]): Promise<Record<number, string>> {
  const query = `SELECT ?tmdb ?ac WHERE { VALUES ?tmdb { ${tmdbIds.map((id) => `"${id}"`).join(' ')} } ?f wdt:P4947 ?tmdb; wdt:P1265 ?ac }`;
  const res = await fetch(`https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`, {
    headers: { Accept: 'application/sparql-results+json', 'User-Agent': UA },
  });
  const data = await res.json();
  return Object.fromEntries(data.results.bindings.map((b: any) => [Number(b.tmdb.value), b.ac.value]));
}

const BOX = /coffret|collection|int[ée]grale|trilogie|t[ée]tralogie|saga|box ?set|\b\d\s*(?:à|a|-)\s*\d\b/i;

/**
 * Formats from, in order: the product title, the "(DVD)" suffix of the label (lost when AlloCiné truncates it),
 * then the shop URL slug ("…-Edition-Digibook-Liam-Neeson-Blu-ray").
 */
export function editionFormats(title: string, label: string, shopUrl: string | null): Format[] {
  const sources = [
    title.replace(/[\[\]()]/g, '/'),
    label.match(/\(([^)]+)\)\s*$/)?.[1] ?? '',
    (shopUrl?.split('/').find((part) => part.includes('-')) ?? '').replace(/-/g, ' ').replace(/blu ray/gi, 'blu-ray'),
  ];
  for (const source of sources) {
    const formats = parseFormats(source);
    if (formats.length) return formats;
  }
  return [];
}

function hdCover(src: string | undefined) {
  if (!src) return null;
  return src
    .replace(/^http:/, 'https:')
    .replace(/\/\d{4}-1(\/|\.jpg)/, '/1507-1$1') // Fnac size code: 1507 = 400x530
    .replace(/\._SL\d+_\./, '._SL600_.'); // Amazon: up to 600px
}

function parseTiles(html: string, tmdbId: number): Edition[] {
  return html.split('class="provider-tile dvd-tile"').slice(1).flatMap((tile) => {
    const product = tile.match(/cproduct=(\d+)/)?.[1];
    const link = tile.match(/class="meta-title-link" title="([^"]+)"[^>]*>([^<]+)</);
    if (!product || !link) return [];
    const title = decode(link[1]).trim();
    const label = decode(link[2]).trim();
    const img = tile.match(/class="thumbnail-img[^"]*" src="([^"]+)"/)?.[1];
    const dest = tile.match(/data-destination=([A-Za-z0-9%=]+)/)?.[1];
    const shopUrl = dest ? Buffer.from(decodeURIComponent(dest).replace(/ACr/g, ''), 'base64').toString().split('?')[0] : null;
    return [{
      id: `ac-${product}`,
      title,
      formats: editionFormats(title, label, shopUrl),
      isBox: BOX.test(title),
      cover: hdCover(img),
      ean: img?.match(/\/(\d{13})\.jpg/)?.[1] ?? null,
      shop: tile.match(/dvd_merchant&quot;:&quot;(\w+)/)?.[1] ?? null,
      shopUrl: shopUrl?.startsWith('https://') ? shopUrl : null,
      price: tile.match(/à partir de ([\d,]+ €)/)?.[1] ?? null,
      movies: [tmdbId],
    }];
  });
}

async function editionsOf(allocineId: string, tmdbId: number) {
  const html = await text(`https://www.allocine.fr/film/fichefilm-${allocineId}/vod-dvd/`);
  return parseTiles(html, tmdbId);
}

async function tmdbMovie(id: number) {
  const res = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${process.env.EXPO_PUBLIC_TMDB_KEY}&language=fr-FR`);
  const m = await res.json();
  return { title: m.title as string, year: (m.release_date as string)?.slice(0, 4) };
}

function loadDb(): Db {
  try {
    return JSON.parse(readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { generatedAt: '', movies: {}, editions: {} };
  }
}

/** Same AlloCiné product under several films = a box set holding them all. */
function merge(db: Db, tmdbId: number, editions: Edition[]) {
  for (const e of editions) {
    const known = db.editions[e.id];
    db.editions[e.id] = known ? { ...e, movies: [...new Set([...known.movies, tmdbId])] } : e;
  }
  db.movies[tmdbId].editions = editions.map((e) => e.id);
}

async function main() {
  const ids = process.argv.slice(2).map(Number);
  const db = loadDb();
  const acIds = await allocineIds(ids);
  for (const id of ids) {
    const movie = await tmdbMovie(id);
    db.movies[id] = { ...movie, allocineId: acIds[id] ?? null, editions: [] };
    if (!acIds[id]) {
      console.log(`✗ ${movie.title}: no AlloCiné id on Wikidata`);
      continue;
    }
    const editions = await editionsOf(acIds[id], id).catch((e) => (console.log(`✗ ${movie.title}: ${e.message}`), []));
    merge(db, id, editions);
    console.log(`✓ ${movie.title} (${movie.year}): ${editions.length} editions`);
    await sleep(DELAY_MS);
  }
  db.generatedAt = new Date().toISOString();
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2) + '\n');
}

if (process.argv[1]?.endsWith('harvest-editions.ts')) main();
