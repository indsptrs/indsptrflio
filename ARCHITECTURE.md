# ARCHITECTURE.md - Portfolio V2 ("INDRA.")

Read with PRD.md, AGENTS.md and DESIGN.md. If they conflict with this file, stop and ask.

## 01. System Overview
The site is a static Astro build served by Vercel. All pages are pre-rendered HTML. The browser runs small vanilla JavaScript modules for interaction only. One serverless function (`api/contact.js`) receives the contact form and sends mail through Resend.

There is no database, no CMS and no server-side rendering.

## 02. Architecture
| Layer | Choice |
|---|---|
| Framework | Astro, `output: 'static'` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), tokens in `src/styles/global.css` |
| Client logic | Vanilla JavaScript ES modules, no framework |
| Images | `astro:assets` `<Image />`, sources in `src/assets/images/` |
| Fonts | Self-hosted `woff2` in `public/fonts/` |
| Backend | One Vercel function, `api/contact.js` (Node runtime) |
| Email | Resend HTTP API |
| Hosting | Vercel, repo `indsptrs/Portofolio` |
| CI | GitHub Actions on Ubuntu |
| Runtime pin | Node LTS, version in `.nvmrc` and `package.json` `engines` |

No Docker. CI on Ubuntu replaces "works on my machine" checks.

## 03. Request Flow
**Page view**
1. Browser requests a path (for example `/works/kris`).
2. Vercel serves pre-built HTML, CSS, JS, images and fonts from its CDN.
3. The theme is pure CSS (`prefers-color-scheme`); there is no theme script.
4. Page modules initialise (`reveal`, `sticky-stack`, `mobile-menu`, and so on) only if their markup exists on the page.

**Contact form**
1. Visitor fills Name, Email, Message and presses "Send Inquiry".
2. `contact-form.js` validates inline, then `POST /api/contact` with JSON.
3. `api/contact.js` validates again on the server, checks the honeypot, applies a rate limit, then calls Resend.
4. Function returns `{ ok: true }` or `{ ok: false, error: "<code>" }`.
5. UI shows sending, success or error state, writing text only with `textContent`.

## 04. Data Model
All content lives in `src/data/`. Components read data; they never contain copy.

**`projects.js`** (array, one object per project)
- `slug` (string, unique, kebab-case)
- `shortName` (string, e.g. "KRIS"), `fullName` (string, optional)
- `type` (`"project"` | `"case-study"` | `"exploration"`), used for the filter pills on `/works`
- `categories` (array of 1–3 strings from a fixed list, for example `UI/UX`, `UI Design`, `Web Design`, `Mobile App`, `System`, `Visual Identity`) and `icon` (optional logo; initials are the fallback)
- `featured` (boolean) and `featuredOrder` (number, only the 4 Selected Works)
- `year`, `role`, `duration`, `platform`, `tools` (array), `liveUrl` (optional)
- `summary` (one sentence) and `result` (one line, factual)
- `cover` (imported image), `og` (path in `public/og/`)
- Case-study fields (all optional except `slug`, `name`, `type`): `summary`, `year`, `timeline`, `services[]`, `liveUrl`, `hero` (image + alt), `brand` (`{ logo, colors[{name, hex}], fonts[] }`), `challenge` (`{ headline, text }`), `solution` (`{ headline, text }`), `resultImage`, `results` (`{ headline, text, metrics[{ value, label }] }`, at most 3, real numbers only). A block with no data is not rendered. `check:data` fails on empty strings and on more than 3 metrics.

**`experience.js`** (array): `{ organization, role, period, url? }` (`summary` optional, unused by the row list). `url` only when the owner provides a real link; no url means a plain row. Single source for the Landing Journey (4–5 entries) and the About page. Must match the owner's CV. KKN is not included.

**`site.js`**: `process` (array of `{ title, text }`, 4 steps for About), name, role line, location ("Bogor, Indonesia"), social links (Dribbble, LinkedIn, Instagram; Behance only if the owner provides a URL), `contactInterests` (the select options). No email, no phone, no address.

**Build-time data check** (`scripts/check-data.mjs`, run with `npm run check:data`): prints warnings during development and fails the build when run with `--strict`, which the release build and the production CI job use. It fails if a rendered string contains "TBD", "lorem", "placeholder" or "TODO"; if a project is missing `cover`, `summary`, `result`, `type` or `categories`, or has more than 3 categories; if a slug repeats; or if `featured` projects are not exactly 4.

## 05. Routing Rules
| Path | File | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` | Hero, Showcase, About preview, Selected Works, Journey |
| `/works` | `src/pages/works/index.astro` | One grid with filter pills (All, Projects, Case Studies, Explorations) |
| `/works/<slug>` | `src/pages/works/[slug].astro` | Generated with `getStaticPaths()` from `src/data/projects.js` |
| `/about` | `src/pages/about.astro` | Story, My Work Process, full Journey |
| `/contact` | `src/pages/contact.astro` | Heading, form, "Stay connected" card. Footer CTA hidden here |
| `/404` | `src/pages/404.astro` | Styled not-found page |
| `/id`, `/id/works`, `/id/works/<slug>`, `/id/about`, `/id/contact` | `src/pages/id/*` | Same views with `lang="id"` (see Language) |
| `/api/contact` | `api/contact.js` | POST only |

- Hash is used only for in-page anchors (none are required). There is no `#contact` anchor; contact is the `/contact` route.
- Trailing slash policy: `trailingSlash: 'never'`, set once in `astro.config.mjs`.
- Every route is a full page load (no client-side router, no view transitions). Focus and scroll follow browser defaults, including back/forward restoration. Do not add scripts that move focus. The skip-to-content link covers keyboard users. If a client-side router is ever added, revisit this rule.
- Each page sets its own `<title>` through `BaseLayout.astro`.
- Every page gets title, description, Open Graph tags and canonical URL from `BaseLayout.astro`.

## 06. Business Logic
### Client Scripts
Location: `src/scripts/`. Each module exports an `init()` and returns early when its markup is absent or when the preference does not apply.

| Module | Purpose | Guard |
|---|---|---|
| `scroll-loop.js` | One shared `requestAnimationFrame` scheduler; modules register a callback | stops when tab hidden or no listeners |
| `hero-cursors.js` | Four floating labelled cursors in the hero (timer-driven `transform`) | `pointer: fine`, width ≥ 900 px, not reduced motion, paused when hero is off screen |
| `parallax-wall.js` | Showcase wall: scale 1.35 to 1 and column Y offsets (middle -55, outer +89 to 0) from one scroll progress, `transform` only | not reduced motion; static below 768 px |
| `sticky-stack.js` | Scale and overlay on covered cards | width above 720 px, not reduced motion |
| `reveal.js` | IntersectionObserver reveal, wipe, media dim, read focus | 2.5 s failsafe shows everything |
| `mobile-menu.js` | Hamburger menu: open/close, focus trap, Esc, `inert` on the page, closes at 768 px and up | no JS: the header links render inline in a simple wrapped row |
| `contact-form.js` | Validation, `fetch`, status states | none |

Rules:
- Use the standard `<script>` tag so Astro/Vite bundles and minifies the code.
- Initial JS budget stays ≤ 100 KB gzip; check the build output after each task.
- Write dynamic text with `.textContent`; build elements with `createElement`. Never `.innerHTML`.
- Read layout once per frame; write styles after reads.

### Contact Function (`api/contact.js`)
Request: `POST /api/contact`, `Content-Type: application/json`.
```json
{ "name": "string", "email": "string", "interest": "string", "message": "string", "website": "" }
```
`website` is the honeypot: hidden from people, must be empty.

Server steps, in order:
1. Reject any method other than POST (405).
2. Check the `Origin` header against an allow-list (403 otherwise). The list is every entry of `ALLOWED_ORIGINS` (comma-separated, for example the production domain) plus `https://${process.env.VERCEL_URL}`, which Vercel sets for each deployment, so Preview URLs pass. Never allow a wildcard such as `*.vercel.app`. The check is a basic guard against other sites posting to the endpoint, not strong protection, because non-browser clients can send any header; the honeypot and rate limit remain necessary.
3. Parse JSON with a body size limit (about 10 KB).
4. If `website` is not empty, return `{ ok: true }` without sending (silent drop).
5. Validate: name 1–100 characters; email valid format, ≤ 200; `interest` must be one of the allow-list values (`UI/UX Design`, `Web Design`, `Mobile App`, `Something else`; the list is a constant shared in one place, and an unknown value is `invalid_input`); message 10–2000 characters. Trim all.
6. Rate limit by IP: 5 requests per 10 minutes. This is an in-memory best effort (serverless instances do not share memory). If spam appears, move to a shared store later.
7. Call Resend `POST https://api.resend.com/emails` with `Authorization: Bearer ${RESEND_API_KEY}`:
   - `from`: `CONTACT_FROM_EMAIL` (default `onboarding@resend.dev`)
   - `to`: `CONTACT_TO_EMAIL`
   - `reply_to`: the visitor's email
   - `subject`: `New portfolio inquiry from <name>`
   - body as plain text (no HTML), so visitor input cannot inject markup; it lists name, email, interest, then the message
8. Return `{ ok: true }` (200), or `{ ok: false, error: "invalid_input" | "rate_limited" | "send_failed" }` with generic messages. Never return Resend's raw error.

Logging: log only status codes and error codes. Never log the key, the destination email, or message content.

Without a verified domain, Resend only delivers to the email address of the Resend account. That is enough for this site because mail goes to the owner's own inbox.

### Theme
Pure CSS. Dark tokens on `:root`, light tokens inside `@media (prefers-color-scheme: light)`. No JavaScript, no `data-theme`, no `localStorage`. There is no `is:inline` script anywhere in the project (owner decision 26 Nov).

### Language (i18n)
Owner decision 26 Nov evening: English (default) and Indonesian.
- `astro.config.mjs`: `i18n: { defaultLocale: 'en', locales: ['en', 'id'], routing: { prefixDefaultLocale: false } }`. English paths stay as they are; Indonesian paths are `/id`, `/id/works`, `/id/works/<slug>`, `/id/about`, `/id/contact`, plus `/id/404` is not needed (one 404).
- Page bodies live once, in `src/views/*.astro` (Home, Works, WorkDetail, About, Contact) and take a `lang` prop. `src/pages/*` (English) and `src/pages/id/*` (Indonesian) are thin wrappers that pass `lang`. Do not copy markup between languages.
- UI strings: `src/i18n/ui.js` exports `{ en: {...}, id: {...} }` and a helper `t(lang, key)`; a missing `id` key falls back to `en`. Content text fields in `src/data/*` may be a plain string (same in both languages) or `{ en, id }`; helper `pick(value, lang)` returns `value[lang] ?? value.en ?? value`.
- `BaseLayout.astro` sets `<html lang>`, canonical, and `<link rel="alternate" hreflang="en|id|x-default">` for the same page; `@astrojs/sitemap` is configured with the i18n option.
- Language switch (header and mobile menu): a link pair, `<a href>` to the equivalent URL in the other language (a helper `altPath(pathname, lang)` strips or adds `/id`). `aria-current="true"` on the active option. No redirect by browser language, no cookie, no script.
- Contact form: field values (`interest` etc.) stay English codes; only labels and messages change. `contact-form.js` reads its messages from `data-*` attributes rendered per language. The function returns codes, never text.
- `scripts/check-data.mjs` prints a warning for every `{ en }` field that has no `id`; with `--strict` it still passes (Indonesian content may arrive later) but lists the count.

## 07. Build, CI and Deploy
`package.json` scripts: `dev`, `build`, `preview`, `lint`, `check:data`.

`.github/workflows/ci.yml` on every push and pull request:
1. Checkout.
2. Setup Node from `.nvmrc`, with npm cache.
3. `npm ci`.
4. `npm run lint`.
5. `npm run check:data`.
6. `npm run build`; print the size of `dist/_astro` so JS and CSS budgets are visible.

Vercel:
- Framework preset: Astro. Production branch stays `master` (v1) until cutover; branch `v2` gets Preview deployments.
- Set the four environment variables (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS`) for Production and Preview.
- A push deploys only if the build passes.

Repository hygiene:
- Branch `v2` starts as a clean tree (no Git LFS, no `.gitattributes` LFS rules). All images and fonts are normal Git files; keep each source image under about 3 MB.
- `.gitignore`: `node_modules`, `dist`, `.astro`, `.env`, `.vercel`.
- One lockfile (`package-lock.json`).

## 08. Security
**Frontend rules (owner's rules, mandatory)**
1. No `<script is:inline>`. All client scripts use the standard `<script>` tag. No exception.
2. No `.innerHTML` and no `set:html`. Use `.textContent` / `.innerText` for any dynamic or user-provided data.
3. Secrets are processed only in the server function `api/contact.js`. Not in client scripts. Not in Astro frontmatter either: this is a static build, so frontmatter output is written into the HTML.

**Secrets and environment variables**
- Names (values only in Vercel project settings, for Production and Preview, and in a local `.env` that is git-ignored): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS`. (`VERCEL_URL` is provided by Vercel; do not set it.)
- `.env.example` lists the names with empty values and is committed. `.env` is in `.gitignore`.
- Never paste a key into chat, an issue or a commit. If a key leaks, revoke it in Resend and create a new one.

**HTTP headers** (in `vercel.json`):
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` with camera, microphone and geolocation disabled.
- Content-Security-Policy: start as `Content-Security-Policy-Report-Only` (self for scripts, styles, fonts, images, connect; no inline scripts exist, so no hash or `unsafe-inline` is needed for scripts), check the browser console on the preview deploy, then enforce. Do not enforce on release day without testing on the preview URL.

**Privacy**
- Owner's email, phone and home address never appear in HTML, data files or images.
- No third-party analytics or trackers without approval.

## 09. Migrations (Cutover from v1)
### Cutover Steps
1. Tag the current v1: `v1-final`.
2. Finish v2 on branch `v2`; v1 stays live meanwhile.
3. Run the release checklist (Section 09) on the v2 Preview URL.
4. Merge `v2` into `master` (or switch the Vercel production branch to `v2`).
5. Smoke test production, including one real form submission.
6. Keep the `v1-final` tag for rollback.

### Release Checklist (cross-device parity)
- Open the Preview URL on at least one other laptop, one tablet and one phone; compare fonts, images and layout with the owner's main machine.
- Check widths 320, 390, 768, 1024, 1366, 1440, 1920 and zoom 90–150%: no horizontal scroll.
- Check both themes on every page.
- Run Lighthouse on the production build for Landing, Works and one case study; record Performance and Accessibility (targets in PRD Section 08, Success Metrics).
- Keyboard-only walkthrough; reduced motion enabled walkthrough.
- Network tab: no request returns 404 (fonts, images, logos).
- Send one real contact message; confirm it arrives and the email address of the visitor is the reply-to.
- No "TBD", placeholder text, broken image or missing logo anywhere.
