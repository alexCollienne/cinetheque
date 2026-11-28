import type { Movie } from './library';

const BASE = 'https://api.themoviedb.org/3';

type TmdbMovie = { id: number; title: string; release_date?: string; poster_path?: string | null };
type Video = { key: string; site: string; type: string; iso_639_1: string; official: boolean };
export type MovieDetails = TmdbMovie & {
  overview: string;
  runtime: number | null;
  backdrop_path: string | null;
  genres: { id: number; name: string }[];
  videos: { results: Video[] };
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
  get<MovieDetails>(`/movie/${id}`, { append_to_response: 'videos', include_video_language: 'fr,en,null' });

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
