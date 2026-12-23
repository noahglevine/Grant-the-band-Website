# granttheband.com rebuild

You are building and maintaining the website for GRANT the band, an indie rock band with a horn section from Long Island, NY. Noah Grant (lead vocals, rhythm guitar) owns this repo. Replacing a Wix site at granttheband.com.

## Goal

A stranger should think "these guys are great live" within 3 seconds. Originals ride on that credibility.

**Homepage principle: lead with the release and the dates, never a tagline.** Restraint over explanation. Present like an established band (reference: wilderado.co): logo, current release, dates, music, video, newsletter. No sales copy on home.

Conversions, in priority order:
1. Newsletter signup (new music and show dates; primary, on every page except /book, which stays buyer-only)
2. Booking inquiry (/book)
3. Stream Meroke Lane
4. Follow on Instagram (footer only, never a hero CTA)

## Stack

- Astro (current stable release, static output), deployed on Netlify from GitHub
- `main` = production. All work on branches, opened as PRs so Netlify builds a deploy preview. Never merge to main or touch DNS without Noah's explicit OK.
- Fonts self-hosted via Fontsource: Montserrat (variable; confirmed as the Meroke Lane cover font, Regular 400 caps) and Reenie Beanie
- `@astrojs/sitemap`
- Netlify Forms for the booking form (no backend)
- Email signup: Kit. Our own styled form (`Signup.astro`, every variant) POSTs via fetch to `https://app.kit.com/forms/10116057/subscriptions` (field `email_address`, form uid 2dc4489060). No Kit script, no Kit styling. Success: "Check your inbox to confirm." Error: "That didn’t go through. Try again." Without JS it falls back to a plain POST to Kit.
- YouTube clips as click-to-load facades (lite-youtube or equivalent, pinned version). No iframes on first load.
- No Instagram feed embed. The one third-party embed on first scroll is the Spotify player in the Music section (Noah's call; it sets Spotify's own cookies once it loads). No trackers beyond Cloudflare Web Analytics: `cloudflareAnalyticsToken` in `site.ts`, beacon script on production only, nothing until the token is set. The one exception (Noah 12/23/26): the ticket click count at `/tickets` (below), which keeps date + source + show per click and nothing about the person.
- Keep dependencies minimal. Pin versions.

## Pages (4, plus a 404)

- `/` home
- `/shows` upcoming dates
- `/book` EPK for talent buyers and private events
- `/now` link-in-bio page for the Instagram bio
- `/404`: title "WRONG STOP.", gold line "This page isn’t on the line.", buttons "Home" (primary) and "Shows", then the newsletter signup. noindex.

## Data

`src/data/shows.json` is the only place show dates live:

```json
[
  { "date": "2027-02-27", "doors": "19:30", "time": "20:00", "venue": "The Stephen Talkhouse", "address": "161 Main St", "town": "Amagansett, NY", "url": "<venue event page>", "tickets": "<ticket page>", "price": "28.81" }
]
```

- **`/tickets` (W14), the one ticket link we own.** `netlify/functions/tickets.mts`: a 302 (never cached) to the ticket page of the next upcoming show with `tickets` (or `?show=<slug>` when that show is still on sale), tagged `utm_source=granttheband&utm_medium=<source>`; no show on sale sends people to `/shows`. `?from=` is one of site-home, site-shows, ig-bio, ig-story, fb, yt, tt, email, bandsintown, qr; anything else counts as `direct`. Each real click writes one Netlify Blobs key `<NY date>/<source>/<show>/<id>` (no IP, cookie or user agent kept); bots, link-preview fetchers and HEAD requests are redirected but not counted (`isBot` in `src/lib/tickets.ts`), and a failed write never blocks the redirect. Deploy previews count into their own store (`ticket-clicks-preview`), production into `ticket-clicks`. Totals: `/tickets/counts?key=<TICKET_COUNTS_KEY>` (`ticket-counts.mts`, JSON by day, source and show); the key is a Netlify environment variable only, never in the repo; production returns 404 until it's set. Our "Get tickets" buttons all go through `/tickets` (hero and home tickets `site-home`, /shows `site-shows`, /now `ig-bio`); MusicEvent `offers.url` stays the direct ticket URL. `/tickets` is disallowed in robots.txt. Pure helpers are tested in isolation; functions are bundled by Netlify from `netlify/functions/`.
- `time` is when the music starts (the ticket's SET). `doors` (optional) adds a DOORS line before SET. `tickets` (optional) is the ticket link: the MusicEvent `offers.url`, and where `/tickets` sends people from the gold primary "Get tickets" button under the ticket (new tab). `price` (optional, USD) goes in `offers` only, never on the page. `url` stays the quiet "Details" link (the venue's event page).

- Upcoming shows only (date >= build date), sorted ascending, on `/shows` and home.
- Home shows section renders ONLY when there are upcoming dates. When empty, omit it entirely.
- `/shows` with no upcoming dates: "No dates announced." plus an inline email signup "Get them first."
- `address` is the street address (optional). Nag’s Head Ale House is "396 New York Ave" (confirmed).
- Generate schema.org `MusicEvent` JSON-LD for each upcoming show (home when shown, and `/shows`), with `streetAddress` (when set), `image` (`og/home.png`), `doorTime` (when `doors` is set) and `offers` (url, price, USD, InStock) when `tickets` is set.
- Under every ticket (/, /shows, /now): small quiet gold text links (15px phone, 16px desktop, 44px tap height) "Directions" (Google Maps search for venue + address + town, new tab) and "Add to calendar" (`/calendar/<date>-<venue>.ics`, built per upcoming show by `src/pages/calendar/[slug].ics.ts`: title "GRANT the band at <venue>", start = date/time, 3h, location = venue + address + town; served as `text/calendar` via `netlify.toml`). "Details" joins them only when `url` is set. A show with `"ticketsSoon": true` and no `tickets` ends the row with plain gold text "Tickets coming soon" (not a link) until the ticket link is set. Never a price on the page; doors only as the ticket's DOORS line. Preview sample tickets get no links.
- `/now` shows the next show in a single row, or hides the row if none.

`src/data/now.json` holds the /now top card: `{ "title": "", "url": "", "poster": "" }`. Updated weekly to match the latest Instagram post.

## Brand source of truth

Website must match the approved Canva masters in "GRANT the band - Social Templates". When in doubt, match Instagram.

The masters (Canva folder "GRANT the band - Social Templates"): 4:5 and 9:16 Show announcement ticket ("NEXT STOP."), 9:16 Live clip, 4:5 Photo master, 4:5 Lyric card.

### Colors (the only tokens)

```
--night:  #10151C   page background, scrims (cool blue-black, NOT brown)
--cream:  #F4EBDD   headlines, primary text
--gold:   #F6CB8A   ALL labels, subtext, links, primary buttons (dark text #10151C on gold buttons)
--amber:  #E3A35C   thin rules only (1-2px)
--copper: #AE5F2A   ticket/print accents only
```

Site ticket labels (GRANT THE BAND / LIVE / DATE / SET / LINE) use `--ticket-label` #944F21, copper darkened to 5.13:1 on the ticket paper (AA). #AE5F2A (3.9:1) stays for print (EPK, social templates).

Ticket only: paper `#F3E9D6`, ink `#1E1E1E`.
No browns, no other surfaces. Hairline dividers are cream at low opacity. Text contrast 4.5:1 or better.

### Type

- One display face: Montserrat Regular (400), ALL CAPS, letter-spacing 0.06em. Confirmed as the Meroke Lane cover font (see `public/images/ASSETS.md`). Set in one place: `--display` in `global.css`.
- Headlines are regular weight. Bold (700) only for show dates (the ticket: venue, date, set, line values). No 800/900 anywhere. UI text (buttons, nav) is 500.
- Body: Montserrat 400, sentence case, 18px phone / 20px desktop, line-height 1.55, max-width 65ch.
- Handwritten accent: Reenie Beanie (replaces Caveat everywhere). Max one handwritten line per screen.
- Max two text levels per section: title + one small gold line.
- Section titles get a 64px x 2px amber rule above them (matches the "NEXT STOP." master).
- Sizes: H1 clamp(60px, 13vw, 144px). Section titles (H2): 40px phone, max 56px desktop, regular weight, tracked caps, amber rule above. Gold label lines 15px+, uppercase. Nav 17px. Buttons 18px label, 56px min height, pill. Captions and footer 16px min. Nothing below 15px.

### Layout

- Photo-first. Real photos full bleed with a night gradient scrim behind any text, and only behind the text: the middle of the hero frame (the jump) stays clear and bright. Hero scrim on phones runs from the bottom up (`--scrim`: ~94% night behind the whole text block, so the neon sign at the stage front doesn't read through the wordmark, fading to 0 by mid-frame), on desktop from the bottom-left corner (`--scrim-desktop`). Tuned so over every frame of the loop the hero logo stays above 3:1 and the gold lines above 4.5:1. That is the one gradient allowed (OG cards use the same night scrim).
- No empty colored boxes as the main visual. Until photos land, use a single neutral night block, not dashed boxes. Sections without their photo yet (the photo band) stay hidden.
- Buttons: exactly two styles. Primary = gold fill, night text. Secondary = 1px cream outline. No gold-outline variant (placeholder buttons use the primary style).
- Section spacing: 96px desktop / 64px phone between sections, nothing taller.
- No green anywhere. No emoji, no stock imagery, no AI-generated visuals, no template look. The scrim is the only gradient.
- Mobile first. Most traffic comes from Instagram on phones.

### Shows = the ticket

Deploy previews only (`CONTEXT === "deploy-preview"`): when there are no real upcoming shows, two sample tickets render so the design can be reviewed: Cooper Bluff, Oyster Bay, NY, [DATE], 6 - 9 PM; The Stephen Talkhouse, Amagansett, NY, [DATE], 8 PM. Never on production or local builds, and no MusicEvent JSON-LD for them.

Desktop (900px+): tickets in a 2-column grid, each max 540px wide, 48px gap, rotation alternating -2deg / +1.5deg. Phones keep one column with the stub underneath.

Each show renders as the "Next stop." ticket: cream paper `#F3E9D6`, rounded corners, perforated stub, labels in copper caps (GRANT THE BAND / LIVE / DATE / SET / LINE), venue large in ink `#1E1E1E`, town under it, "LINE: MEROKE LANE" on every ticket, the stub carries only the date (MM/DD) and the "No." line (no "ADMIT ONE" or "KEEP THIS STUB"), handwritten "see you there" in Reenie Beanie (first ticket only, to keep one handwritten line per screen), -2deg rotation on desktop, 0 on phone. Section title "NEXT STOP.". Hidden when there are no dates.

### Signature and credits

- GTB handwritten monogram (white): `public/images/gtb-monogram.svg` small in the footer; the favicons render it on night (`scripts/make-images.cjs`).
- No photographer credits on the site right now (Noah's call), including the Cooper Bluff photos. If credits come back, add them to `photographers` in `site.ts`; they then show in alt text and the footer. Every photo is in `photos` in `site.ts` with its credit, and the footer shows credits for photos actually rendered.

### Photo and video handling

Warm grade for the hero video loop (and any band footage), via `scripts/grade-video.sh`:

```
colorbalance=rs=0.10:gs=0.02:bs=-0.12:rm=0.08:bm=-0.10:rh=0.04:bh=-0.06,eq=saturation=0.92:contrast=1.04
```

### Assets

`public/images/ASSETS.md` is the asset manifest (sources, sizes, alt text, credits, what's missing). Read it before touching images.

- Hero: `public/video/hero-desktop.mp4` (landscape screens) / `hero-phone.mp4` (portrait), over `hero-desktop-poster.jpg` / `hero-phone-poster.jpg` in a `<picture>`. The video fades in once it plays; reduced-motion visitors get the poster and download no video. `Hero.astro` only includes a loop if its file exists. The loops are already graded: never re-grade.
- Clip thumbnails: Talkhouse stage, 89 North (Noah + trombone), and for the Cooper Bluff full show `cooper-golden-hour.jpg` (color, 540px, card size only). `cooper-horns.jpg` stays out of the main flow. Photo band: 89 North full band.
- Cooper photos are small originals (540px and 1086px). Card/thumbnail sizes only, never upscaled or full bleed.
- `scripts/make-image-sizes.sh` writes 1200px copies of the 2400px photos to `public/images/sized/` for srcset. Never resize the Meroke Lane cover: it would strip its Content Credentials.
- Alt text follows ASSETS.md, with "GRANT the band" in full instead of "GRANT".

### Voice

Confident and dry. No self-deprecation, no hype words, no horn jokes, no em dashes. Write "GRANT the band" in all body copy, never just "GRANT".

### Wordmark

Lives only in `src/components/Wordmark.astro`; set `wordmarkSvg` in `src/data/site.ts` to swap in the real logo. Hero lockup: "GRANT" in the display face with "the band" in Reenie Beanie (gold) under the right edge; it is the H1. Phones: at most 70vw wide (15vw font, capped at 9svh by height). Desktop (900px+): at most 30vw wide. Small header/footer wordmark: "GRANT THE BAND" in display caps, no handwriting.

## Navigation (all pages)

Shows (`/shows`), Music (`/#music`), Live (`/#live`; the old `#video` anchor still lands there), Shop (`shopUrl` in `site.ts`, https://shop.granttheband.com, the Shopify store), Newsletter (the signup on the current page, else `/#newsletter`), Booking (`/book`).

- One fixed header (`Header.astro`). On home it starts transparent over the hero with no wordmark (the hero logo is the headline) and pins once the hero has scrolled away; inner pages are pinned from the start. Pinned: solid night (#10151C, nothing shows through) with a 1px hairline rule (drawn inside), "GRANT the band" wordmark left (links home), nav right (1024px+), a compact gold "Shows" pill far right (44px, the bar is too slim for the 56px page button). 64px tall from 900px, 56px below. It slides away on scroll down (after ~120px) and back on scroll up; with reduced motion it never hides and nothing animates.
- Under 1024px: "Menu" opens the set list: a full-screen night overlay with the GTB monogram (links home) and "Close" on top, "tonight’s set" in Reenie Beanie, the six pages as a numbered set list (01 Shows / 02 Music / 03 Live / 04 Shop / 05 Newsletter / 06 Booking, display caps 30px, 60px rows), then "Next stop: <Fri Dec 11> · <venue>" linking to that ticket on /shows, then the social icons. Focus stays inside, Esc closes and returns focus to Menu, the page behind is inert and doesn't scroll. Without JS the nav wraps under the bar.

## Back to top (all pages)

`BackToTop.astro`, included in `Base.astro`: a 56px round button fixed bottom-right (night fill, 1px cream outline) with only a cream up-chevron (18px stroke icon) centered in it, `aria-label="Back to top"`. No monogram on it: the GTB monogram lives in the footer only (where it also links to the top). The button fades in only after the hero has scrolled away (on pages without a hero, the first screen) and fades out whenever a ticket (with its links), a signup form or a footer (the site footer or /now's) passes through the bottom strip of the screen where it sits, so it never covers them. Both links scroll to the top smoothly (instantly for reduced motion) without adding `#top` to the URL, and move keyboard focus to the page's H1. Without JS the button stays hidden and the footer monogram jumps to `#top` (the `<body>` id).

## Home sections and copy

Use this copy as written. Typographic apostrophes and quotes. Never use em dashes anywhere on the site.

1. Hero: 100svh. The media is a full-bleed background layer behind the logo and buttons ([HERO VIDEO LOOP or PHOTO: full band, golden hour]; until it lands, a neutral night block in that same layer), graded warm, night gradient scrim. Video rules: self-hosted MP4, 6 to 10 sec, under 3 MB, poster image, `playsinline`, prefers-reduced-motion shows the poster.
   - The jump (Noah mid-air, center of the frame) must stay fully visible on every size, in the loop and the posters. Nothing sits over it.
   - Desktop (900px+): the content block (logo, label, "OUT EVERYWHERE", buttons) is left-aligned at the bottom-left, 6vw from the left and 10vh from the bottom.
   - Phones: the content block is anchored to the bottom, left-aligned, logo just above the buttons. On tall phones (9:16 or narrower) the media layer is lifted 10% (ceiling only) so the jump clears the text.
   - The logo is the H1.
   - Below: gold label "MEROKE LANE", then "OUT EVERYWHERE".
   - Buttons: "Shows" (to `/shows`) is the one primary (gold) button at every size, except while an upcoming show has `tickets`: then that slot is "Get tickets · <Feb 27>" straight to the ticket page (new tab), and the first build after the show puts "Shows" back (W13, Talkhouse until 2/27/27), then "Listen" (to Meroke Lane on Spotify) as secondary (outline). Phones (<600px): no Listen in the hero (Shows + the song pill). Tablets (upright iPads included) and desktop show Shows + Listen.
   - The loop downloads one file only: `hero-phone.mp4` on portrait screens, `hero-desktop.mp4` otherwise. Reduced motion, Save-Data and `prefers-reduced-data` get the poster and no video.
   - Song button: its own row under Listen / Shows (a 44px pill, 16px label, cream outline on a translucent night fill; lighter than the page buttons), reading ▶ Play “Man on a Train” (the ▶ is an inline SVG, not an emoji). On tap it plays `public/audio/hero-song.mp3` (`preload="none"`: nothing is fetched until the tap) over the muted loop, which keeps playing. While it plays the button reads "Pause". When the excerpt ends it becomes a link, "Hear the full song on Spotify", to the track (`links.manOnATrainSpotify`, https://open.spotify.com/track/3Qhvz4YM1P0mKKuur6SoIG), opening in a new tab.
   - The song button renders only once `hero-song.mp3` exists. Until then previews show a placeholder and production shows nothing. No video swap: the hero never replaces the loop.
   - Short phones (max-height 720px) get tighter vertical spacing in the hero text so the extra row doesn't push the wordmark into the jump.
   - No tagline, no location line, no sub paragraph.
2. Next stop (only when there are upcoming dates): title "NEXT STOP.", every upcoming show as a full ticket, equal billing (and each one's MusicEvent JSON-LD). 900px+: two per row, equal size (900 to 1099px use a narrower stub and a 26px venue so two fit). Under 900px: a sideways swipe row (CSS scroll-snap) labelled "Upcoming shows", each ticket about 80% of the screen (`100vw - 72px`, max 540px) so 40px of the next shows, tickets focusable, with position dots under it (44px targets, "Show 1 of 2", the current one gold). One show: a single ticket, no swipe, no dots. Each ticket keeps its Directions / Add to calendar / Tickets coming soon row. Then "Get the dates first" to `#newsletter` (smooth scroll). Each ticket on /shows has the id `<date>-<venue>` (`/shows#2027-02-27-the-stephen-talkhouse`).
3. Music (`#music`): cover art, title "MEROKE LANE" (heading only, no gold line), the Spotify player for the EP (`links.merokeLaneEmbed`, dark theme, 352px tall, full width of the text column, title "Listen to Meroke Lane on Spotify", no autoplay), one gold primary "Listen" button (the Spotify EP), then one row of small text links: Apple Music · YouTube. Text block vertically centered against the cover art.
   - The player is injected only when the section is within ~400px of the viewport (IntersectionObserver), with `loading="lazy"`, after a no-cors check that Spotify is reachable. Its 352px is reserved so nothing shifts. Hero and first paint load nothing from Spotify.
   - Fallback (JS off, Spotify blocked or not loaded in 10s): the numbered tracklist in Spotify order (Spotify is the source of truth): 1. “Meroke” 2. “Horizon” 3. “Peace of Mind” 4. “Waking Up” 5. “Man on a Train”.
   - Home only. Never on /now (keep it instant).
4. Shop (`#shop`), after Music: title "SHOP" (amber rule), three products from the store, in this order: GTB Signature Tee, GRANT the band Tee, GTB Signature Hoodie (`shopFeatured` in `site.ts`, title + store handle). Each card: square image (lazy, from Shopify's CDN, srcset), name, price (gold), linking to its product page. Then "Shop all" to the store. Read at build time by `src/lib/shop.ts`: `/products.json` first, then each product's `/products/<handle>.js` (the store-wide feed answers 404 on this store). Anything that fails is left out; nothing back means no section at all. `SHOP_FEED_URL=https://shop.invalid npm run build:production` checks that. Phones: a sideways row (62% cards); 720px+: three across.
5. Live (`#live`): title "LIVE". Three clip cards (YouTube IDs in `site.ts`, from ASSETS.md), song in quotes plus a gold line: “Man on a Train” / Live at The Stephen Talkhouse; “Around the Moon” / Live at 89 North; Full show (no quotes, not a song) / Live at Cooper Bluff. Link "More on YouTube".
6. Between Live and the signup, while a Stephen Talkhouse show is upcoming (`FeatureStrip.astro`): the Talkhouse feature strip, full bleed, its own frames from the hero loop (never the hero poster again): `talkhouse-room.jpg`, the wide room cut in blue light, at 21:9 from the top so the neon sign stays out (phones: `talkhouse-room-phone.jpg`, 4:5, Noah and the drummer), under the night scrim from the bottom-left: "Back at The Stephen Talkhouse." (display, section-title size) and "Sat Feb 27 · Amagansett" (gold label). The whole strip links to that ticket on /shows. After the show (the next build), it reverts to the photo band: the 89 North full band, no text.
7. Newsletter (`#newsletter`): title "FIRST TO KNOW.", gold line "New music and show dates, before anyone else." Email field + "Sign up". Same copy everywhere the signup appears (except the /shows empty state's inline "Get them first.").

Section titles are statements, not category words. Nav labels stay Shows, Music, Live, Shop, Newsletter, Booking.
8. Footer (every page): small wordmark, the social icon row, "Booking: contact@granttheband.com", "Merch: shop.granttheband.com" (links to the store), "Get the dates first" (to the signup on the page, `/#newsletter` from /book), photo credits, "© 2026 GRANT the band", GTB monogram. No location line. Every footer link is a 44px target.

Social icons (`SocialIcons.astro`, footer and phone menu): one monoline set drawn in the component (Instagram, Facebook, Spotify, YouTube, TikTok; Facebook's label is "GRANT the band on Facebook"), 24px icons in 44px targets, each `aria-label`led with the platform name, cream (gold on hover).

Not on home: venue list, press quote, booking teaser. Those live on `/book`.

## /shows

- H1 "Shows". One ticket per upcoming show from shows.json, then a quiet gold "Get the dates first" link to the signup on the page (`#newsletter`).
- Empty: "No dates announced." + inline signup "Get them first."

## /book copy

- Section order: top photo + intro > Watch first > Played + Press > Formats + Tech at a glance > Press kit > Contact.
- H1: "BOOKING."
- Full-bleed photo directly under the header: `89north-full-band.jpg`, 50vh phone / 60vh desktop, object-fit cover.
- "Indie rock with a horn section from Long Island. Originals plus the covers people came for. Two summers as the residency band at Cooper Bluff." (The full venue list lives in Played.)
- When a real show is coming up, one gold line under the intro links to /shows: "Next stop: <Fri Dec 11>, <venue>".
- Formats, each with one line under it:
  - Full band with horns: "6-piece with horns. Built for clubs, residencies and outdoor nights."
  - Trio: "Acoustic. Built for private events and acoustic shows."
  - Duo: "Acoustic and stripped down. Built for private events and smaller rooms."
  - Then Set lengths "2 to 3 hours." (all in `book` in `site.ts`).
- "Tech at a glance" under Formats, styled like a Formats entry (title + gold lines), from `book.tech`: 6 players · 19 inputs / 2 mono DIs on lead (acoustic + trigger pad) / Vocal FX on lead mic (XLR in and out) / 3 vocal mics / We bring our own PA. Then the "Download stage plot (PDF)" link. Never render the plot image on the page.
- "Watch first": three clips, full band first.
- "Played", in this order: The Stephen Talkhouse / Cooper Bluff (with "Summer Residency, 2025 and 2026" as a small gold second line) / 89 North / Piquet Lane Tennis & Swim Club / The Villager / Nag’s Head Ale House. No dates on any other venue. "Summer Residency" is capitalized.
- "Press" (on /book only, never home; `press` in `site.ts`), in this order, each with an amber left rule, cream quote, small gold attribution:
  1. “Everyone is executing their instrument… top shelf.” Phillip Torvik, producer, reviewing “Man on a Train” on TikTok ("on TikTok" is plain text, no link, by Noah's call).
  2. “High-energy live performances with emotionally charged songwriting.” Rolling Hype, February 2025 · Read the feature (links to https://rollinghype.com/grant-the-band-the-energy-the-originals-and-the-covers-you-cant-miss/, new tab, rel="noopener").
- Stage plot: "Download stage plot (PDF)" under Tech at a glance, linking `/press/grant-the-band-stage-plot.pdf`. Renders only if that file exists.
- "Press kit" section (its own section, after Formats): "Our EPK, plus photos and logos for your flyers and socials.", primary button "Download EPK (PDF)" (`/press/grant-the-band-epk.pdf`, the 2-page EPK), then a secondary text link "Full press kit (photos, logos, stage plot)" (`/press/grant-the-band-press-kit.zip`). Each renders only if its file exists.
- `scripts/make_press_kit.py` (Noah's) is the only way the EPK and press kit get built. Run it from the repo root (`pip install reportlab qrcode pillow`, then `python3 scripts/make_press_kit.py`; it downloads Montserrat and Reenie Beanie from raw.githubusercontent.com). It writes `public/press/grant-the-band-epk.pdf` (2 pages) and `public/press/grant-the-band-press-kit.zip`, which unzips to `GRANT-the-band-Press-Kit/` with the EPK, the stage plot, Photos/, Logos/ (monogram, light and dark wordmarks), Music/ (EP cover) and Bio.txt. Commit both outputs. Rerun it whenever venues, photos, press, formats or the tracklist change: its copy lives in the script, not in `site.ts`. `npm run build` never runs it. The stage plot PDF is Noah's file, used as-is.
- Contact: "Email contact@granttheband.com with the date, the room and your budget. We answer within a day." Plus a Netlify form, fields in this order: name, email, phone (optional, `type="tel"`), date, venue or event type (placeholder "Club, private event, wedding, festival"), budget, message. Honeypot field is visually hidden and aria-hidden.
- No fan signup block on /book. The page is for buyers only.
- Do not add a band member photo grid. The lineup rotates.

## /now

Single phone-width column: a visually hidden `<h1>GRANT the band</h1>`, wordmark, gold label "MEROKE LANE · OUT EVERYWHERE", top card from now.json ("The one you just watched"; a centered gold play button on the poster, same style as the Live clips; under the title a gold "Watch on Instagram" text link, same URL, new tab; poster in a 4:5 frame, taller posters cropped from 25% down so the jump stays in and the stage floor drops out; omitted on production while now.json is empty), next show row, buttons "Get show dates" (primary), "Listen to Meroke Lane" (Spotify EP), "Merch" (`shopUrl`, with UTM), "Watch us live", "Book us". Footer "Contact: contact@granttheband.com" and "granttheband.com". Meta description: "GRANT the band. The latest clip, the next show, and where to listen." No "Long Island" and no "Better in the room" on /now. Add UTM params to outbound links (utm_source=instagram&utm_medium=bio).

Feature week: `feature` in now.json (`{ "label", "url", "until": "YYYY-MM-DD" }`) puts one link first and biggest, right under the wordmark and above the top card: the primary gold button, full width, 72px tall, 21-24px label. It drops off on the first build after `until` (Long Island date), and `"feature": null` restores the normal order. When it points at the Meroke Lane EP, the "Listen to Meroke Lane" button leaves the list below so it never shows twice. "Get show dates" stays the list's primary. Meroke Lane week (W6): Sat 11/21 to Sat 11/28, 2026. Talkhouse tickets (W14): "Get tickets: Talkhouse, Sat Feb 27" to `/tickets?from=ig-bio`, until 2027-02-27.

## Links

- Spotify (artist, footer and socials): https://open.spotify.com/artist/7lsyuqqd27UuWS2mcYnSZe
- Spotify, Meroke Lane EP (every "Listen" button, /now with UTM): https://open.spotify.com/album/6sBrvYJHa66nYqVTg6bNa2. No HyperFollow anywhere.
- YouTube: https://www.youtube.com/@GRANTtheband
- Instagram: https://www.instagram.com/grant_theband
- Facebook: https://www.facebook.com/GRANTthebandmusic
- TikTok: https://www.tiktok.com/@granttheband
- Apple Music, Meroke Lane EP: https://music.apple.com/us/album/meroke-lane-ep/6793211371

## Redirects (netlify.toml, 301)

```
/book-online           -> /book
/music                 -> /#music
/video                 -> /#live
/about                 -> /
/shop                  -> https://shop.granttheband.com
/category/*            -> https://shop.granttheband.com
/product-page/*        -> https://shop.granttheband.com
```

## SEO

- Home title: "GRANT the band | Indie Rock from Long Island, NY"
- Home meta + OG description: "GRANT the band. Meroke Lane out everywhere. Listen, watch, and get show dates."
- /book title: "Book GRANT the band | Live Band for Venues and Private Events, Long Island"
- Meta descriptions in the band voice, no em dashes, no "unforgettable"
- og:site_name "GRANT the band", OG image per page (1200x630) from `scripts/make-images.cjs`: `89north-full-band.jpg` under the night scrim, the hero wordmark lockup, one gold label ("MEROKE LANE · OUT EVERYWHERE" for home and /now, "BOOKING" for /book, "SHOWS" for /shows)
- MusicGroup JSON-LD on home, MusicEvent per show
- Google Search Console verification meta tag: Noah will supply

## Placeholders Noah still owes

Logo SVG (the wordmark is still the type version), Search Console token, Cloudflare Web Analytics token. Labeled placeholders show on previews only.

## Production guard

On `CONTEXT === "production"` nothing unfinished renders: no [BRACKETED] text, no `.ph`, `.ph-inline`, `.ph-tag` or `.ph-btn`. A null value omits its element (`showPlaceholders` in `src/lib/env.ts`). `npm run build` ends with `scripts/check-dist.mjs`, which fails a production build if bracketed placeholder text or placeholder classes reach `dist/` HTML (`npm run build:production` to try it locally); on previews it only lists them. Never invent facts, stats or quotes.

## Brand rules (non-negotiable)

- Band-first "we" voice. Confident and dry. Earnest only when a song earns it.
- Never self-deprecating, never apologetic, never defensive. No jokes at the band's expense.
- No em dashes. No try-hard or corporate copy. No begging CTAs.
- Never promote Encore or any app. No family, day job or personal details.
- Talkhouse promo (Feb 27): no close-ups of the Feb 2026 Talkhouse trombonist or lead guitarist. The strip's wide frame shows them small and full length; its phone frame leaves them out.
- Never fake live footage. No AI-generated visuals on the site. One exception, approved by Noah: the released Meroke Lane EP cover, which Canva's Content Credentials list as made with Canva AI. It is the official release artwork, used unaltered with its credentials intact. Nothing else AI-made.

## Phases

**Phase 1 (launch):** scaffold Astro, tokens, fonts, three pages with copy and placeholders, shows.json + empty state, Netlify Forms booking form, redirects, sitemap, JSON-LD. Open a PR. Noah reviews the deploy preview on his phone.

**Phase 2:** real assets swapped in, Kit wired (done), stage plot/rider PDF, analytics token, UTMs.

**Cutover (Noah does this with you, step by step):** export Wix contacts CSV and media, confirm registrar, lower DNS TTL a day ahead, point domain to Netlify, confirm HTTPS, re-verify Search Console, submit sitemap, swap IG bio to /now. Cancel Wix after two stable weeks, before auto-renew.

## Implementation decisions (Phase 1)

- Astro 7.x needs Node >= 22.23.4. Netlify pins `NODE_VERSION` in `netlify.toml`; `.nvmrc` says 24.
- `src/data/site.ts` holds every link, the booking email and asset paths. `null` renders a labeled placeholder on previews and is omitted on production.
- Clean URLs without trailing slashes (`build.format: 'file'`, `trailingSlash: 'never'`).
- "Upcoming" shows are computed at build time in America/New_York, so a show stays listed through its own day. Needs a rebuild after show dates pass (daily build hook planned for Phase 2).
- "Details" on a show row renders only when `url` is set.
- `/now` has its own compact signup at the bottom; "Get show dates" jumps to it. "Watch us live" goes to `/#live` (internal, no UTM).
- YouTube facade is a small in-repo custom element (`ClipFacade.astro`), using youtube-nocookie on click.
- `npm run build` runs `scripts/check-copy.mjs` first and fails on em dashes or "unforgettable".
- OG images (band photo + scrim + lockup) and favicons (monogram on night) render from `scripts/make-images.cjs`.

## Ongoing maintenance

- Tap targets: every link is at least 44px tall. The header and footer wordmark links and /book's "Read the feature" get it from padding (offset by negative margin), so the type and the layout don't move.
- After every change on a PR branch: `npm run build:preview && npm run screenshots`. For other sizes or pages: `SCREENSHOT_SIZES=393x852,1194x834 SCREENSHOT_PAGES=home,now npm run screenshots`. That writes full-page Playwright (headless Chromium) screenshots of `/`, `/book`, `/now`, `/shows` and `/404` at 390x844, 1312x634 (laptop) and 1440x900 to `screenshots/` (`<page>-<width>.png`: home, book, now, shows, 404 × 390, 1312, 1440). Build with `CONTEXT=deploy-preview` so the sample tickets show, as on the preview. Commit them with the change and list the file names in a PR comment. The script fails on horizontal overflow. If a headless browser can't run in the environment, say so to Noah instead of skipping.

- New show: Noah says "add 12/5 Talkhouse 8pm". Edit shows.json on a branch, open a PR, merge after Noah approves the preview.
- Weekly: update now.json to the latest post.
- Keep this file current when decisions change.
