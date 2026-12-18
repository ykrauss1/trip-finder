# Trip Finder / Kosher Fly (trip-finder): notes for every chat that works on this repository

Yossi works in several Claude chats at once. They share this repository, not their
conversations. Read this file and `git log` before changing anything, and add a line
here when you set up something the other chats must know.

## Working
- `git pull --rebase` first. Push to main only after Yossi approved that change in the chat.
- Bump `var APP_VER` in index.html once per release (the loader cache-busts every file with it).
- Before delivering: `node --check` on every js/ file. All js/ files share one global scope, so a
  second function with the same name silently replaces the first (it has happened: sortWindows).
- There are two result paths: the specific-destination cards (windowCard / flightCard in
  js/08-ui-cards.js) and the multi-destination / ski scan (card() in js/10-main.js). A change to
  one usually needs the other too.
- Write to Yossi in Hebrew. Do not remove a feature without agreeing it with him first.
- Two dates in Hebrew text read right to left: departure first (on the right), "←", then the return.
  Wrap each date in <bdi>; a wrapper with no Hebrew letters needs dir="rtl", or it runs left to right.

## Look (Dec 2026, Yossi approved the design canvas "Kosher Fly · עיצוב חדש")
- Light theme: the colour variables in style.css :root, plus the "Light theme overrides" block at
  the end. The period colours (.bc-*) are the same as before and must stay.
- Cards (v77): the best flight per date, the rest folded; both directions side by side; the Shabbat
  checks as short coloured chips that open (details.fc-v) to the full text. Nothing was dropped.
- Shabbat is a choice of the traveller (STATE.allowShabbat and the margins), never imposed.
  Shabbat is shown as the two candles drawing.

## Partners
- "הזמן" goes to Aviasales through our Travelpayouts marker (TP_AVIA, aviasalesLink). Kayak is only
  the small secondary link. The ski scan and the cheaper-day tip use Aviasales too (v75).

## Data
- Google Flights (DataCrawler google-flights2 on RapidAPI) through the Supabase function
  Flights-gflights is the only source; the Skyscanner subscription was cancelled.

## Name (18.12.2026)
- Two names, one site: "Trip Finder" first (for everyone), "Kosher Fly" second (for those who keep
  Shabbat). The header, <title>, meta description and the JSON-LD alternateName carry both.
  A logo for Trip Finder is coming from Yossi.

## English (18.12.2026, stage 1)
- ?lang=en (or the עברית/English switch in the header, kept in localStorage tf_lang) turns the page
  left to right and swaps every Hebrew text on screen from the dictionary js/00-i18n-en.js
  (engine: js/00-i18n.js). The Hebrew code is untouched; a text missing from the dictionary just
  stays Hebrew. To find them: open with ?lang=en and run tfMiss() in the console.
- Keys are the Hebrew text with numbers/times/codes/Latin words written "#". A new Hebrew text in
  the code needs a line in the dictionary.
- CerviniaLive passes &lang=en|he in kosherFlyUrl.
- Logo: img/logo-h.png (header), img/icon-*.png (favicon, apple-touch, og:image), from Yossi (Gemini).

## Sign-in (18.12.2026, v83)
- js/11-auth.js: same Supabase project as CerviniaLive. Google (button only when the provider is on,
  read from /auth/v1/settings) or a CerviniaLive username+password (rpc cl_login_email).
  Signed in, saved searches sync to table tf_saved (one row per user, RLS own row) via persistSaved.
  SQL in cervinia-data/supabase/sql/cl_google.sql.
- The data-source button (provBtn) shows only with ?dev=1 (remembered in localStorage tf_dev).

## Install as an app (18.12.2026, v84)
- manifest.webmanifest + sw.js (network first, last copy only offline; other hosts untouched) +
  js/12-install.js: the header button "⬇ התקנה" opens Chrome/Edge/Android's install prompt, or on
  iPhone the Add-to-Home-Screen steps. Hidden inside the installed app. Icons: img/icon-*.png,
  maskable img/icon-mask-192/512.png. Bump the CACHE name in sw.js only if its rules change.
