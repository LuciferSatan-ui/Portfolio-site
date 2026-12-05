import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

type Record = {
  name: string;
  score: number;
};

const allowedGames = new Set(['runner', 'shooter']);

function cleanName(value: unknown) {
  if (typeof value !== 'string') return 'Guest';
  return value
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20) || 'Guest';
}

export const prerender = false;

export const GET: APIRoute = async ({ url, locals }) => {
  const game = url.searchParams.get('game');
  if (!game || !allowedGames.has(game)) {
    return new Response(JSON.stringify({ error: 'Invalid game' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const store = env.SESSION;
  if (!store) {
    return new Response(JSON.stringify({ error: 'Leaderboard unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  let records: Record[] = [];
  try {
    records = JSON.parse(await store.get(`leaderboard:${game}`) || '[]');
  } catch {
    records = [];
  }

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  let body: { game?: unknown; name?: unknown; score?: unknown };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const game = typeof body.game === 'string' ? body.game : '';
  const score = typeof body.score === 'number' ? Math.floor(body.score) : NaN;
  const maximum = game === 'runner' ? 100000 : 100;
  if (!allowedGames.has(game) || !Number.isFinite(score) || score < 1 || score > maximum) {
    return new Response(JSON.stringify({ error: 'Invalid score' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const store = env.SESSION;
  if (!store) {
    return new Response(JSON.stringify({ error: 'Leaderboard unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const key = `leaderboard:${game}`;
  let records: Record[] = [];
  try {
    records = JSON.parse(await store.get(key) || '[]');
  } catch {
    records = [];
  }

  records.push({ name: cleanName(body.name), score });
  records.sort((a, b) => b.score - a.score);
  records = records.slice(0, 25);
  await store.put(key, JSON.stringify(records));

  return new Response(JSON.stringify(records), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
};
