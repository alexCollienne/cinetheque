import type { Movie } from './library';
import { frenchPhysicalReleases, type PhysicalRelease, type ReleaseDates } from './releases';

const BASE = 'https://api.themoviedb.org/3';

type TmdbMovie = { id: number; title: string; release_date?: string; poster_path?: string | null };
type Video = { key: string; site: string; type: string; iso_639_1: string; official: boolean };
export type MovieDetails = TmdbMovie & {
  overview: string;
  runtime: number | null;
  backdrop_path: string | null;
  genres: { id: number; name: string }[];
  videos: { results: Video[] };
  release_dates: ReleaseDates;
};

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams({ api_key: process.env.EXPO_PUBLIC_TMDB_KEY ?? '', language: 'fr-FR', ...params });
  const res = await fetch(`${BASE}${path}?${qs}`);
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

export const imageUrl = (path: string | null | undefined, size = 'w342') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;

export const toMovie = (m: TmdbMovie): Movie => ({
  id: m.id,
  title: m.title,
  year: m.release_date?.slice(0, 4) || undefined,
  poster: m.poster_path ?? null,
});

export const getMovie = (id: number) =>
  get<MovieDetails>(`/movie/${id}`, { append_to_response: 'videos,release_dates', include_video_language: 'fr,en,null' });

/** Best YouTube trailer key: French before English, trailers before teasers, official first. */
export function pickTrailer(videos: Video[]): string | null {
  const score = (v: Video) =>
    (v.type === 'Trailer' ? 4 : v.type === 'Teaser' ? 2 : 0) + (v.iso_639_1 === 'fr' ? 8 : 0) + (v.official ? 1 : 0);
  const best = videos.filter((v) => v.site === 'YouTube').sort((a, b) => score(b) - score(a))[0];
  return best && score(best) > 0 ? best.key : null;
}

export const getTrailer = (id: number) =>
  get<{ results: Video[] }>(`/movie/${id}/videos`, { include_video_language: 'fr,en,null' }).then((r) =>
    pickTrailer(r.results),
  );

export const searchMovies = (query: string) =>
  get<{ results: TmdbMovie[] }>('/search/movie', { query }).then((r) => r.results.map(toMovie));

export type UpcomingRelease = PhysicalRelease & { movie: Movie };

const MAX_PAGES = 5;

async function discoverPhysical(from: string, to: string): Promise<TmdbMovie[]> {
  const params = { region: 'FR', with_release_type: '5', 'release_date.gte': from, 'release_date.lte': to, sort_by: 'popularity.desc' };
  const first = await get<{ results: TmdbMovie[]; total_pages: number }>('/discover/movie', params);
  const more = await Promise.all(
    Array.from({ length: Math.min(first.total_pages, MAX_PAGES) - 1 }, (_, i) =>
      get<{ results: TmdbMovie[] }>('/discover/movie', { ...params, page: String(i + 2) }),
    ),
  );
  return [first, ...more].flatMap((p) => p.results);
}

/** French DVD / Blu-ray / 4K releases between two ISO days, soonest first. */
export async function getUpcomingReleases(from: string, to: string): Promise<UpcomingRelease[]> {
  const movies = await discoverPhysical(from, to);
  const perMovie = await Promise.all(
    movies.map(async (m) => {
      const dates = await get<ReleaseDates>(`/movie/${m.id}/release_dates`).catch(() => ({ results: [] }));
      return frenchPhysicalReleases(dates)
        .filter((r) => r.date >= from && r.date <= to)
        .map((r) => ({ ...r, movie: toMovie(m) }));
    }),
  );
  return perMovie.flat().sort((a, b) => a.date.localeCompare(b.date));
}
