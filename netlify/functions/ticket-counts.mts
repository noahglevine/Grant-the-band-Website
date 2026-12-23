// granttheband.com/tickets/counts?key=<TICKET_COUNTS_KEY> (W14): click totals by day, source
// and show, as plain JSON. The key lives only in Netlify's environment variables (the repo is
// public). On the live site, no key set means no page. Deploy previews only hold test clicks,
// so they open without a key until one is set.
import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { countKeys, clickStore } from '../../src/lib/tickets';

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, private, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

const digest = (s: string) => createHash('sha256').update(s).digest();
const sameKey = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

declare const Netlify: { env: { get(name: string): string | undefined } } | undefined;

export default async (req: Request, context: { deploy?: { context?: string } }) => {
  const url = new URL(req.url);
  const expected = (typeof Netlify !== 'undefined' ? Netlify.env.get('TICKET_COUNTS_KEY') : undefined) ?? process.env.TICKET_COUNTS_KEY;
  const store = clickStore(context);
  const live = store === 'ticket-clicks';
  if (expected ? !sameKey(url.searchParams.get('key') ?? '', expected) : live) {
    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: HEADERS });
  }

  const keys: string[] = [];
  for await (const page of getStore(store).list({ paginate: true })) {
    for (const blob of page.blobs) keys.push(blob.key);
  }
  const counts = countKeys(keys);
  return new Response(
    JSON.stringify({ store: live ? 'live site' : 'deploy preview (test clicks)', asOf: new Date().toISOString(), ...counts }, null, 2),
    { status: 200, headers: HEADERS },
  );
};

export const config = { path: '/tickets/counts', method: ['GET'] };
