import type { Page } from '@playwright/test';

export const inception = { id: 27205, title: 'Inception', release_date: '2010-07-15', poster_path: null };
export const dune = { id: 438631, title: 'Dune', release_date: '2021-09-15', poster_path: null };

const details = (m: typeof inception) => ({
  ...m,
  overview: `Synopsis de ${m.title}.`,
  runtime: 148,
  backdrop_path: null,
  genres: [{ id: 878, name: 'Science-Fiction' }],
  videos: { results: [{ key: `yt-${m.id}`, site: 'YouTube', type: 'Trailer', iso_639_1: 'fr', official: true }] },
});

/** Mocks every TMDB endpoint the app uses. */
export async function mockTmdb(page: Page) {
  await page.route('https://api.themoviedb.org/3/**', (route) => {
    const url = new URL(route.request().url());
    const movie = [inception, dune].find((m) => url.pathname.endsWith(`/movie/${m.id}`));
    if (movie) return route.fulfill({ json: details(movie) });
    const videosOf = [inception, dune].find((m) => url.pathname.endsWith(`/movie/${m.id}/videos`));
    if (videosOf) return route.fulfill({ json: details(videosOf).videos });
    if (url.pathname.endsWith('/search/movie')) {
      const q = url.searchParams.get('query')!.toLowerCase();
      return route.fulfill({ json: { results: [inception, dune].filter((m) => m.title.toLowerCase().includes(q)) } });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.route(/youtube(-nocookie)?\.com|ytimg\.com/, (route) => route.fulfill({ body: '<html>trailer</html>', contentType: 'text/html' }));
}

/** Pre-fills the lists stored by the app (AsyncStorage = localStorage on web). */
export async function seedLists(page: Page, lists: Record<string, (typeof inception)[]>) {
  const stored = Object.fromEntries(
    Object.entries(lists).map(([k, ms]) => [k, ms.map((m) => ({ id: m.id, title: m.title, year: m.release_date.slice(0, 4), poster: null }))]),
  );
  await page.addInitScript((v) => localStorage.setItem('cinetheque:lists', v), JSON.stringify(stored));
}
