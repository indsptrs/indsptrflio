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
3. A tiny theme script in `<head>` sets `data-theme` before first paint.
4. Page modules initialise (`reveal`, `sticky-stack`, `chapter-tracker`, and so on) only if their markup exists on the page.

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
- `chapters` (array): `{ id, title, paragraphs[], images[] }`. Chapters: `overview`, `problem`, `role-stack`, `final-ui`, `process`, `results`. A chapter with no paragraphs and no images is not rendered and not listed in the chapter panel.

**`experience.js`** (array): `{ organization, role, period, url? }` (`summary` optional, unused by the row list). `url` only when the owner provides a real link; no url means a plain row. Single source for the Landing Journey (4–5 entries) and the About page. Must match the owner's CV. KKN is not included.

**`site.js`**: `process` (array of `{ title, text }`, 4 steps for About), name, role line, location ("Bogor, Indonesia"), social links (Dribbble, LinkedIn, Instagram; Behance only if the owner provides a URL), `contactInterests` (the select options), availability text. No email, no phone, no address.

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
| `/api/contact` | `api/contact.js` | POST only |

- Hash is used only for in-page anchors such as chapter ids (`#problem`). There is no `#contact` anchor; contact is the `/contact` route.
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
| `spotlight.js` | Hero pointer glow | `pointer: fine` and not reduced motion |
| `parallax-wall.js` | Showcase wall zoom-out scale and column Y offsets from one scroll progress, `transform` only | not reduced motion; weaker on phone |
| `sticky-stack.js` | Scale and overlay on covered cards | width above 720 px, not reduced motion |
| `reveal.js` | IntersectionObserver reveal, wipe, media dim, read focus | 2.5 s failsafe shows everything |
| `chapter-tracker.js` | IntersectionObserver for active chapter, smooth scroll on click | none |
| `theme.js` | Toggle, save choice, update `aria-pressed` | `localStorage` in try/catch |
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
5. Validate: name 1–100 characters; email valid format, ≤ 200; `interest` must be one of the allow-list values (`UI/UX Design`, `Web Design`, `Other`; the list is a constant shared in one place, and an unknown value is `invalid_input`); message 10–2000 characters. Trim all.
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

### Theme Initialisation
A single inline script in `<head>` of `BaseLayout.astro` sets the theme before first paint, which prevents a flash of the wrong theme. It reads only `localStorage` and the system preference. It processes no user input and touches no secrets.
```html
<script is:inline>
  (function () {
    var theme = null;
    try { theme = localStorage.getItem('theme'); } catch (e) {}
    if (theme !== 'light' && theme !== 'dark') {
      theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```
This is the only `is:inline` script allowed. The owner approved this exception (PRD Section 09, LOCKED).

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
1. No `<script is:inline>`. All client scripts use the standard `<script>` tag. One approved exception: the theme script in Section 06 (Theme Initialisation).
2. No `.innerHTML` and no `set:html`. Use `.textContent` / `.innerText` for any dynamic or user-provided data.
3. Secrets are processed only in the server function `api/contact.js`. Not in client scripts. Not in Astro frontmatter either: this is a static build, so frontmatter output is written into the HTML.

**Secrets and environment variables**
- Names (values only in Vercel project settings, for Production and Preview, and in a local `.env` that is git-ignored): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS`. (`VERCEL_URL` is provided by Vercel; do not set it.)
- `.env.example` lists the names with empty values and is committed. `.env` is in `.gitignore`.
- Never paste a key into chat, an issue or a commit. If a key leaks, revoke it in Resend and create a new one.

**HTTP headers** (in `vercel.json`):
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` with camera, microphone and geolocation disabled.
- Content-Security-Policy: start as `Content-Security-Policy-Report-Only` (self for scripts, styles, fonts, images, connect; hash for the theme script), check the browser console on the preview deploy, then enforce. Do not enforce on release day without testing on the preview URL.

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
