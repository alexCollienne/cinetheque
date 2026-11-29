// Barcode -> product title relay: UPCitemdb blocks browser (CORS) calls, so the web app goes through here.
const ALLOWED_ORIGINS = ['https://alexcollienne.github.io', 'http://localhost:8081', 'http://localhost:8099'];
const DAY = 86_400;

async function lookup(code: string, ctx: ExecutionContext): Promise<Response> {
  const cacheKey = new Request(`https://barcode.cache/${code}`);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  const upstream = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${code}`);
  // 400 = invalid code, 404 = unknown: both are final answers. Anything else (429 quota, 5xx) is retried later.
  if (!upstream.ok && upstream.status !== 400 && upstream.status !== 404) {
    return Response.json({ title: null }, { status: 502 });
  }
  const data: { items?: { title?: string }[] } = await upstream.json().catch(() => ({}));
  const title = data.items?.[0]?.title ?? null;
  // Found titles never change; unknown codes may get added upstream, so retry those after a day.
  const res = Response.json({ title }, { headers: { 'Cache-Control': `max-age=${title ? 30 * DAY : DAY}` } });
  ctx.waitUntil(caches.default.put(cacheKey, res.clone()));
  return res;
}

export default {
  async fetch(req: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    const origin = req.headers.get('Origin') ?? '';
    const cors = { 'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0], Vary: 'Origin' };
    const code = new URL(req.url).searchParams.get('code') ?? '';

    const res = /^\d{8,14}$/.test(code)
      ? await lookup(code, ctx)
      : Response.json({ error: 'code must be 8 to 14 digits' }, { status: 400 });
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};
