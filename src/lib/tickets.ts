// granttheband.com/tickets: the one ticket link we own (W14). Pure helpers, shared by the
// Netlify Functions in netlify/functions/ and safe to test without Netlify.
//
// What a click stores: the New York date, the source and the show. Nothing else: no IP,
// no cookie, no user agent.

// Where a /tickets link was placed: /tickets?from=<source>. Anything else counts as "direct".
export const SOURCES = [
  'site-home',
  'site-shows',
  'ig-bio',
  'ig-story',
  'fb',
  'yt',
  'tt',
  'email',
  'bandsintown',
  'qr',
] as const;
export type Source = (typeof SOURCES)[number] | 'direct';

export function sourceFrom(value: string | null | undefined): Source {
  const v = (value ?? '').trim().toLowerCase();
  return (SOURCES as readonly string[]).includes(v) ? (v as Source) : 'direct';
}

// Link-preview fetchers, crawlers, uptime checks and scripts: they still get the redirect,
// they just don't count. An empty user agent is treated as a bot. In-app browsers (Instagram,
// Facebook, LinkedIn, Pinterest) are real people and do count, so only their fetchers are listed.
const BOT =
  /bot\b|bot\/|crawl|spider|slurp|preview|facebookexternalhit|facebookcatalog|meta-externalagent|meta-externalfetcher|whatsapp|telegrambot|discordbot|slackbot|slack-imgproxy|skypeuripreview|linkedinbot|pinterestbot|embedly|vkshare|redditbot|applebot|googleother|google-inspectiontool|google-read-aloud|feedfetcher|mediapartners|lighthouse|headless|phantom|curl|wget|httpie|python|go-http-client|okhttp|java\/|node-fetch|undici|axios|monitor|uptime|pingdom|statuscake/i;

export function isBot(userAgent: string | null | undefined): boolean {
  const ua = (userAgent ?? '').trim();
  return ua === '' || BOT.test(ua);
}

// The ticket page, tagged so the ticket seller sees where the visit came from.
export function ticketTarget(ticketUrl: string, source: Source): string {
  const u = new URL(ticketUrl);
  u.searchParams.set('utm_source', 'granttheband');
  u.searchParams.set('utm_medium', source);
  return u.toString();
}

// Today's date on Long Island, YYYY-MM-DD.
export function nyDate(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

// One blob per click, so two clicks at the same moment never overwrite each other:
// "<date>/<source>/<show>/<epoch ms>-<random>". The key carries everything; the value is empty.
export function clickKey(date: string, source: Source, show: string, now = Date.now(), rand = Math.random()): string {
  const id = `${now}-${rand.toString(36).slice(2, 10)}`;
  return `${date}/${source}/${show}/${id}`;
}

export type Counts = {
  total: number;
  bySource: Record<string, number>;
  byShow: Record<string, number>;
  byDay: Record<string, { total: number } & Record<string, number>>;
};

// Totals from the stored keys. Keys that don't fit the pattern are ignored.
export function countKeys(keys: string[]): Counts {
  // Every source is listed, at 0 until someone taps it, so an empty count reads as zero, not missing.
  const out: Counts = { total: 0, bySource: Object.fromEntries([...SOURCES, 'direct'].map((s) => [s, 0])), byShow: {}, byDay: {} };
  for (const key of keys) {
    const [date, source, show] = key.split('/');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !source || !show) continue;
    out.total += 1;
    out.bySource[source] = (out.bySource[source] ?? 0) + 1;
    out.byShow[show] = (out.byShow[show] ?? 0) + 1;
    const day = (out.byDay[date] ??= { total: 0 } as Counts['byDay'][string]);
    day.total += 1;
    day[source] = (day[source] ?? 0) + 1;
  }
  out.bySource = sortByCount(out.bySource);
  out.byShow = sortByCount(out.byShow);
  out.byDay = Object.fromEntries(Object.entries(out.byDay).sort(([a], [b]) => b.localeCompare(a)));
  return out;
}

function sortByCount(r: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(r).sort(([, a], [, b]) => b - a));
}

// Clicks on the live site and clicks on deploy previews never mix: previews write to their
// own store, so testing a preview doesn't add to the real counts.
export function clickStore(context?: { deploy?: { context?: string } }): string {
  const where = context?.deploy?.context ?? process.env.CONTEXT ?? '';
  return where === 'production' ? 'ticket-clicks' : 'ticket-clicks-preview';
}
