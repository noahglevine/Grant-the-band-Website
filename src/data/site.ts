// Single source for links, contact info and assets.
// Anything set to null renders as a labeled placeholder on previews and is omitted on
// production (see src/lib/env.ts).

export const SITE_URL = 'https://granttheband.com';

export const links = {
  spotify: 'https://open.spotify.com/artist/7lsyuqqd27UuWS2mcYnSZe', // artist page: footer, socials
  merokeLaneSpotify: 'https://open.spotify.com/album/6sBrvYJHa66nYqVTg6bNa2', // the EP: every "Listen" button
  manOnATrainSpotify: 'https://open.spotify.com/track/3Qhvz4YM1P0mKKuur6SoIG', // after the hero excerpt ends
  // Spotify player for the EP on home (dark theme). Loaded only near the viewport, never on /now.
  merokeLaneEmbed: 'https://open.spotify.com/embed/album/6sBrvYJHa66nYqVTg6bNa2?theme=0' as string | null,
  youtube: 'https://www.youtube.com/@GRANTtheband',
  instagram: 'https://www.instagram.com/grant_theband',
  facebook: 'https://www.facebook.com/GRANTthebandmusic',
  tiktok: 'https://www.tiktok.com/@granttheband',
  appleMusic: 'https://music.apple.com/us/album/meroke-lane-ep/6793211371' as string | null, // the EP
  // Meroke Lane on YouTube. Falls back to the channel until there's a playlist URL.
  merokeLaneYoutube: null as string | null,
};

// Shopify merch store (Printful). Nav "Shop", footer, /now "Merch".
export const shopUrl = 'https://shop.granttheband.com';

// The home Shop row: these three, in this order, read from the store at build time.
// `handle` is the product's URL slug on the store (it kept its original slug when renamed).
export const shopFeatured = [
  { title: 'GTB Signature Tee', handle: 'short-sleeve-unisex-t-shirt-gtb-signature' },
  { title: 'GRANT the band Tee', handle: 'short-sleeve-unisex-grant-the-band-t-shirt' },
  { title: 'GTB Signature Hoodie', handle: 'unisex-hoodie-gtb-signature' },
];

export const bookingEmail = 'contact@granttheband.com' as string | null;

// Real logo, when Noah sends it: drop the SVG in public/ and set the path here.
// Until then Wordmark.astro renders the type version.
export const wordmarkSvg = null as string | null; // e.g. '/logo.svg'

// GTB handwritten monogram, white on transparent. Footer (SVG) and favicon (rendered on night).
export const monogram = { svg: '/images/gtb-monogram.svg', png: '/images/gtb-monogram.png' };

// Google Search Console verification token (content attribute only).
export const searchConsoleToken = null as string | null;

// Cloudflare Web Analytics beacon token. The script loads on production only, once set.
export const cloudflareAnalyticsToken = null as string | null;

// Kit newsletter form. Plain POST from our own styled form; no Kit script or styling.
export const kit = {
  action: 'https://app.kit.com/forms/10116057/subscriptions',
  uid: '2dc4489060',
};

// Photographer credits. Every photo names one of these (or null while the credit is
// missing), and the footer lists the credits for photos actually rendered on the site.
// None shown at the moment (Noah's call); add { id: { handle, url } } to credit someone.
export const photographers: Record<string, { handle: string; url: string }> = {};
export type PhotographerId = string;

export type Photo = {
  src: string;
  // Smaller copy for srcset, from scripts/make-image-sizes.sh. Same pixels, resized.
  small?: { src: string; width: number };
  width: number;
  height: number;
  alt: string;
  credit: PhotographerId | null; // null = no credit shown (Talkhouse, 89 North, hero video: by Noah's call)
};

// From public/images/ASSETS.md. Alt text follows that file, with "GRANT the band" in full
// and the photographer named where known. Cooper photos are small originals: card sizes only.
export const photos = {
  heroDesktop: {
    src: '/images/hero-desktop-poster.jpg',
    width: 1920,
    height: 1080,
    alt: 'GRANT the band on stage at the Stephen Talkhouse, Noah mid-jump with his guitar',
    credit: null,
  },
  heroPhone: {
    src: '/images/hero-phone-poster.jpg',
    width: 1080,
    height: 1920,
    alt: 'GRANT the band singer Noah mid-jump with his guitar at the Stephen Talkhouse',
    credit: null,
  },
  // The home Talkhouse strip: the wide "room" cut of the hero loop (0.4s, blue light) and its
  // vertical cut, trimmed to Noah and the drummer. Frames from the graded loop: never re-grade.
  talkhouseRoom: {
    src: '/images/talkhouse-room.jpg',
    width: 1920,
    height: 1080,
    alt: 'GRANT the band on stage at the Stephen Talkhouse in blue light, the full band and the room',
    credit: null,
  },
  talkhouseRoomPhone: {
    src: '/images/talkhouse-room-phone.jpg',
    width: 880,
    height: 1100,
    alt: 'GRANT the band singer Noah at the mic with his guitar at the Stephen Talkhouse, the drummer behind him',
    credit: null,
  },
  talkhouseStage: {
    src: '/images/talkhouse-stage.jpg',
    small: { src: '/images/sized/talkhouse-stage-1200.jpg', width: 1200 },
    width: 2400,
    height: 1600,
    alt: 'GRANT the band on stage at the Stephen Talkhouse under green light',
    credit: null,
  },
  northFullBand: {
    src: '/images/89north-full-band.jpg',
    small: { src: '/images/sized/89north-full-band-1200.jpg', width: 1200 },
    width: 2400,
    height: 1600,
    alt: 'GRANT the band, full band on stage at 89 North',
    credit: null,
  },
  northNoahTrombone: {
    src: '/images/89north-noah-trombone.jpg',
    small: { src: '/images/sized/89north-noah-trombone-1200.jpg', width: 1200 },
    width: 2400,
    height: 1600,
    alt: 'GRANT the band singer Noah singing with the trombone player beside him at 89 North',
    credit: null,
  },
  // Thumb for the Cooper Bluff "Full show" card. Small original: card size only, never upscaled.
  cooperGoldenHour: {
    src: '/images/cooper-golden-hour.jpg',
    width: 540,
    height: 360,
    alt: 'GRANT the band singer Noah singing at golden hour at Cooper Bluff',
    credit: null,
  },
  // Not used in the main flow (black and white); kept for reference.
  cooperHorns: {
    src: '/images/cooper-horns.jpg',
    width: 1086,
    height: 724,
    alt: 'GRANT the band’s horn section playing at Cooper Bluff, black and white',
    credit: null,
  },
  cover: {
    // Original only: keeps the cover's Content Credentials intact (see ASSETS.md).
    src: '/images/meroke-lane-cover.jpg',
    width: 2000,
    height: 2000,
    alt: 'Meroke Lane EP cover: railroad tracks running into a golden sunset',
    credit: null, // band artwork, not a photo credit
  },
} satisfies Record<string, Photo>;

export function srcset(photo: Photo): string | undefined {
  return photo.small ? `${photo.small.src} ${photo.small.width}w, ${photo.src} ${photo.width}w` : undefined;
}

// Hero: graded loops from ASSETS.md (already graded, do not re-grade). Hero.astro uses each
// video only if the file exists in public/, so the posters carry the hero until then.
export const hero = {
  videoDesktop: '/video/hero-desktop.mp4',
  videoPhone: '/video/hero-phone.mp4',
  // "Play “Man on a Train”": an audio excerpt over the muted loop. Fetched only on tap.
  song: '/audio/hero-song.mp3',
  posterDesktop: photos.heroDesktop,
  posterPhone: photos.heroPhone,
};

// Full-bleed photo between Video and Newsletter on home. Hidden while null.
export const photoBand: Photo | null = photos.northFullBand;

// Every photo the site renders, for footer credits.
const photosInUse: (Photo | null)[] = [hero.posterDesktop, hero.posterPhone, photoBand, photos.cover, photos.talkhouseRoom, photos.talkhouseRoomPhone];

export const ep = {
  title: 'Meroke Lane',
  cover: photos.cover as Photo | null,
  // EP tracklist in Spotify order (Spotify is the source of truth, confirmed by Noah).
  tracks: ['Meroke', 'Horizon', 'Peace of Mind', 'Waking Up', 'Man on a Train'],
};

export type Clip = {
  title: string;
  isSong: boolean; // songs render in quotes; "Full show" doesn't
  where: string;
  youtubeId: string | null;
  thumb: Photo | null;
};

// From ASSETS.md "YouTube embeds". Full band first. /book uses this order as-is.
export const clips: Clip[] = [
  { title: 'Man on a Train', isSong: true, where: 'Live at The Stephen Talkhouse', youtubeId: 'Fz9s33Rsvh8', thumb: photos.talkhouseStage },
  { title: 'Around the Moon', isSong: true, where: 'Live at 89 North', youtubeId: 'a1R_eGE8rbk', thumb: photos.northNoahTrombone },
  { title: 'Full show', isSong: false, where: 'Live at Cooper Bluff', youtubeId: 'cTb2dEve5B8', thumb: photos.cooperGoldenHour },
];

export function creditsInUse(): { handle: string; url: string }[] {
  const used = [...photosInUse, ...clips.map((c) => c.thumb)]
    .map((p) => p?.credit)
    .filter((c): c is PhotographerId => Boolean(c));
  return [...new Set(used)].map((id) => photographers[id]);
}

// /book "Press", in this order. Quotes exactly as supplied by Noah; never invent or trim.
export type PressQuote = {
  quote: string;
  source: string; // attribution before the link, no em dashes
  linkText: string | null; // the linked part of the attribution
  url: string | null; // null renders linkText as plain text
};
export const press: PressQuote[] = [
  {
    quote: 'Everyone is executing their instrument… top shelf.',
    source: 'Phillip Torvik, producer, reviewing “Man on a Train”',
    linkText: 'on TikTok',
    url: null, // no link, by Noah's call: "on TikTok" stays plain text
  },
  {
    quote: 'High-energy live performances with emotionally charged songwriting.',
    source: 'Rolling Hype, February 2025 ·',
    linkText: 'Read the feature',
    url: 'https://rollinghype.com/grant-the-band-the-energy-the-originals-and-the-covers-you-cant-miss/',
  },
];

// Footer "Press" (every page with the site footer): outlet and month as the link text, the
// headline for screen readers. Newest first; add an entry to list more. No pull quotes here
// (quotes live in `press` on /book) and no outlet logos unless the outlet supplies one.
export type PressLink = {
  outlet: string; // "NYS Music"
  date: string; // "December 2026"
  headline: string; // the article's own headline, read by screen readers
  url: string;
};
export const pressLinks: PressLink[] = [
  {
    outlet: 'NYS Music',
    date: 'December 2026',
    headline: 'GRANT the band to Perform in Huntington and Amagansett Following “Meroke Lane” EP',
    url: 'https://nysmusic.com/2026/12/07/grant-the-band-to-perform-in-huntington-and-amagansett-following-meroke-lane-ep/',
  },
];

// /book "Played", in this order. Only the residency carries dates, as a small gold second line.
export const venuesPlayed: { name: string; note?: string }[] = [
  { name: 'The Stephen Talkhouse' },
  { name: 'Cooper Bluff', note: 'Summer Residency, 2025 and 2026' },
  { name: '89 North' },
  { name: 'Piquet Lane Tennis & Swim Club' },
  { name: 'The Villager' },
  { name: 'Nag’s Head Ale House' },
];

// /book "Formats". Values as supplied by Noah. null hides the line on production.
export const book = {
  fullBand: '6-piece with horns. Built for clubs, residencies and outdoor nights.' as string | null,
  trio: 'Acoustic. Built for private events and acoustic shows.' as string | null,
  duo: 'Acoustic and stripped down. Built for private events and smaller rooms.' as string | null,
  setLengths: '2 to 3 hours.' as string | null,
  // "Tech at a glance", from the stage plot. Lines as supplied by Noah.
  tech: [
    '6 players · 19 inputs',
    '2 mono DIs on lead (acoustic + trigger pad)',
    'Vocal FX on lead mic (XLR in and out)',
    '3 vocal mics',
    'We bring our own PA',
  ],
};

// Downloads in public/press/. Each renders only once its file exists.
// Noah's files, used as-is (nothing in the build regenerates them).
export const downloads = {
  stagePlot: '/press/grant-the-band-stage-plot.pdf',
  epk: '/press/grant-the-band-epk.pdf', // 2-page EPK
  kit: '/press/grant-the-band-press-kit.zip', // EPK, stage plot, Photos/, Logos/, Music/, Bio.txt
};
