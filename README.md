# Follisix by VCare — HTML + Tailwind CSS + plain JavaScript

No React, no bundler. Open `index.html` directly, or serve the folder (`npx serve .`) for video/captions over HTTP.

```
index.html          page markup (all sections, modals)
css/style.css       BUILT stylesheet (Tailwind output) — the one file index.html loads
css/input.css       Tailwind entry: imports legacy.css + Tailwind layers
css/legacy.css      the approved Follisix design, unchanged (layout, scroll story, animations)
js/data.js          all content (products, routine, concerns, FAQ, video chapters, site config)
js/script.js        all behaviour (scroll story, kit explorer, routine, who, video, FAQ, form)
assets/ fonts/      images, video, captions, self-hosted fonts
```

## Tailwind
`npm install` then `npm run build:css` (or `npm run watch:css`) to regenerate `css/style.css`. Brand tokens (obsidian, gold,
champagne, ivory, display/body/serif fonts) are in `tailwind.config.js`. Preflight is disabled so
Tailwind never resets the design in `legacy.css`. Add utilities in `index.html` and rebuild.

## Go live
Edit `SITE` in `js/data.js`: `booking.endpoint`, `legal.privacyUrl/termsUrl`, `mode: "production"`.
Remove `<meta name="robots" content="noindex, nofollow">` from `index.html` when approved.
