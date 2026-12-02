# Petals Creative Studio Ltd. – Website

Static website: semantic HTML5, modular CSS3, vanilla JavaScript. No frameworks, no build step.

## Run locally (Windows + VS Code)
1. Extract `Petals-Creative-Studio-Website.zip`.
2. In VS Code: **File → Open Folder…** and choose `Petals-Creative-Studio`.
3. Install the **Live Server** extension (Ritwick Dey).
4. Right-click `index.html` → **Open with Live Server**.

Alternative (Python installed): open a terminal in the folder and run `python -m http.server 8000`, then visit http://localhost:8000.
Run it through a server (not by double-clicking the file) so the form redirect to `thank-you.html` works.

## REQUIRED before launch
1. **Company email for forms.** Open `js/main.js` and replace `REPLACE_WITH_APPROVED_COMPANY_EMAIL` in `PETALS_CONFIG.formSubmitTarget` with the approved Petals email, or the masked FormSubmit hash alias after activation. Until this is done, the forms show a setup message instead of submitting.
2. **Activate FormSubmit.** Submit the first test enquiry from the live site and confirm the activation email FormSubmit sends. Then use the hash alias it provides.
3. **Live domain.** Replace `https://www.example.com` in the HTML `<head>` tags, JSON-LD, `sitemap.xml`, `robots.txt` and `siteUrl` in `js/main.js` with the real domain.
4. **Contact details.** No email, phone or social handles were supplied, so none are shown. A labelled placeholder is on `contact.html`.

## Photography
`assets/images/` now holds the photographer's real work, optimised as WebP. Each file keeps the same name so you can swap any image later by dropping in a new file with that name (about 1300 px wide for portraits, 1800 px for landscapes). Names: `hero`, `intro`, `photography`, `film-video`, `content-production`, `podcast`, `live-recording`, `studio-rentals`, `konvo`, `team`, `cta`, and `space-photo-studio`, `space-vintage-set`, `space-content-studio`, `space-podcast-studio`, `space-live-recording`, `space-outdoor`, `space-makeup`.
- Alt text and crop focus for each image are set in `img()` (the `_ALT` and `_FOCUS` lists) if you regenerate pages, or directly in the HTML (`alt`, `style="object-position:..."`).
- **Stand-ins to replace when available:** the supplied photos do not show the Podcast Studio, Content Studio, Live Recording Studio or Outdoor space themselves, so those cards use event and portrait work as stand-ins. Replace them with photos of the actual rooms.
- `assets/images/extra/` holds two unused photos (a bridal detail and a full-length couple portrait).

## Structure
- `index.html`, `about.html`, `services.html`, `contact.html`, `thank-you.html`
- `css/` tokens (colours, type, spacing), reset, layout (header/footer), components, then one file per page
- `js/main.js` mobile menu, scroll reveal, services scroll-spy, form tabs, validation, FormSubmit wiring
- `assets/logos/` supplied Petals logo, converted to transparent SVGs: `petals-lockup-dark-bg.svg` (white wordmark, for dark backgrounds), `petals-lockup-light-bg.svg` (dark wordmark, for light backgrounds), `petals-mark-color/white/black.svg`
- `assets/images/` WebP images
- `sitemap.xml`, `robots.txt`

## Editing tips
Colours, fonts and spacing live in `css/tokens.css`. Fonts (Cormorant Garamond, Inter) load from Google Fonts with system fallbacks; download and self-host them if preferred.
The services sub-menu anchors are `#photography`, `#film-video`, `#content-production`, `#konvo`, `#liverecording`, `#studio-rentals`.

## Deploy
Upload the folder contents to Cloudflare Pages, Netlify or Vercel, then point the custom domain and test both forms live.

## Responsive design
Mobile-first CSS with breakpoints at 560, 640, 700, 860 (nav switches to desktop), 900 (two-column layouts), 960 and 1100 px, plus a wider container from 1600 px. On phones: full-screen menu, stacked full-width buttons, compact discipline list, swipeable studio-space carousel, form shown before the map, 16px form fields (prevents iOS zoom) and safe-area padding for notched iPhones. Tested at 320, 375, 390, 430, 768, 1024, 1366 and 1920 px with no horizontal page scroll.

## Motion & interaction (css/motion.css + js/main.js)
- **Rotating hero words:** edit the `<span class="rot-word">` items inside `.rotator` in `index.html` (the first has `is-on`). Also update the screen-reader sentence next to it. Speed: the `2800` in `main.js`.
- **Typewriter (KONVO):** phrases live in the `data-typewriter` JSON attribute on `.typed` in `index.html`. Avoid `&` and apostrophes there.
- **Counters:** `<span class="count" data-to="7">`. They show real facts from the company profile (6 disciplines, 7 spaces, 4 engagement models, 6 workflow stages). Only add figures that are true.
- **Gallery:** the studio-space images on `services.html` open in a lightbox (arrows, swipe, Esc). It uses whichever images you place in `assets/images/`.
- **FAQ:** the questions are in `contact.html`; answers are based on the corporate profile. Edit freely.
- **Loader:** shown once per browser session on first load. Remove the `loading` line in each page's head script to disable.
- **Accessibility/performance:** animations use only transform and opacity, pause when off-screen, and are switched off for visitors with "reduce motion" set. Without JavaScript all content stays visible.
