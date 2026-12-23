// granttheband.com/tickets (W14): sends people to the ticket page of the next show and
// counts the click by source. The redirect never depends on the count: if storage fails,
// people still land on the tickets.
import { getStore } from '@netlify/blobs';
import { upcomingShows, showSlug, type Show } from '../../src/lib/shows';
import { sourceFrom, isBot, ticketTarget, nyDate, clickKey, clickStore } from '../../src/lib/tickets';

const NO_CACHE = {
  'Cache-Control': 'no-store, private, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
};

// The requested show (?show=<slug>) when it still has tickets on sale, else the next one.
function pickShow(slug: string | null): Show | undefined {
  const onSale = upcomingShows().filter((s) => !s.sample && s.tickets);
  return (slug && onSale.find((s) => showSlug(s) === slug)) || onSale[0];
}

export default async (req: Request, context: { waitUntil?: (p: Promise<unknown>) => void; deploy?: { context?: string } }) => {
  const url = new URL(req.url);
  const show = pickShow(url.searchParams.get('show'));
  if (!show?.tickets) {
    return new Response(null, { status: 302, headers: { Location: '/shows', ...NO_CACHE } });
  }
  const source = sourceFrom(url.searchParams.get('from'));

  if (req.method === 'GET' && !isBot(req.headers.get('user-agent'))) {
    const write = (async () => {
      try {
        await getStore(clickStore(context)).set(clickKey(nyDate(), source, showSlug(show)), '1');
      } catch (err) {
        console.error('tickets: count not saved', err);
      }
    })();
    if (context?.waitUntil) context.waitUntil(write);
    else await write;
  }

  return new Response(null, { status: 302, headers: { Location: ticketTarget(show.tickets, source), ...NO_CACHE } });
};

export const config = { path: '/tickets', method: ['GET', 'HEAD'] };
