# DEPLOY_CHECKLIST.md — INDRA. Portfolio v2 (Vercel)

## 1. Environment Variables (Vercel Dashboard)
Add these four variables in **Vercel -> Project Settings -> Environment Variables** for both **Preview** and **Production** (never commit values):

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key for `api/contact.js` |
| `CONTACT_TO_EMAIL` | Destination inbox for contact inquiries |
| `CONTACT_FROM_EMAIL` | Verified sender (default `onboarding@resend.dev`) |
| `ALLOWED_ORIGINS` | Comma-separated allowed origins (e.g. `https://<your-domain>,https://www.<your-domain>`) |

> `VERCEL_URL` is injected automatically by Vercel for Preview deployments; do not set it manually.

## 2. Domain, Indexing & SEO Setup
1. Connect your custom domain in **Vercel -> Project Settings -> Domains** and verify DNS / HTTPS.
2. Add `site: 'https://<your-domain>'` in `astro.config.mjs`.
3. Install and wire `@astrojs/sitemap` with `i18n` config.
4. **Public indexing cutover:** Currently `site.indexable` in `src/data/site.js` is `false` (all pages emit `<meta name="robots" content="noindex, nofollow">` and `public/robots.txt` has `Disallow: /`). When ready for public search indexing:
   - Change `indexable: false` to `indexable: true` in `src/data/site.js`.
   - Update `public/robots.txt` to `Allow: /` and add `Sitemap: https://<your-domain>/sitemap-index.xml`.
5. Add `public/og/default.png` (`1200x630`) and per-project OG images referenced in `src/data/projects.js`.

## 3. Preview Verification
1. Push branch `v2` and open the Vercel Preview URL.
2. Open DevTools Console & Network:
   - Confirm zero 404s for `/fonts/*.woff2`, `/_astro/*`, and images.
   - Check for any `Content-Security-Policy-Report-Only` warnings before switching the header to enforced `Content-Security-Policy`.
3. Test `/contact` (and `/id/contact`) on the Preview URL:
   - Submit a real message; confirm `200 { ok: true }` in Network tab, email arrives in `CONTACT_TO_EMAIL`, and `Reply-To` is the visitor's email.
4. Check dark & light system themes, mobile (`320–430px`), tablet (`768–1024px`), desktop (`1280–1920px`), and run Lighthouse (Performance & Accessibility).

## 4. Cutover (`v2` -> `master`)
1. Confirm `v1-final` tag exists on `master` for instant rollback.
2. Run `npm run lint`, `npm run check:data:strict`, `npm run test:contact`, and `npm run build` locally (or via CI PR check).
3. Merge `v2` into `master` (via Pull Request so `.github/workflows/ci.yml` runs all checks).
4. Smoke test production URLs (`/`, `/works`, `/works/kris`, `/about`, `/contact`, `/id`, `/404`) and send one real contact message.

## 5. Rollback
- **Fastest (Vercel Dashboard):** Go to **Deployments**, locate the previous `v1` production deployment, click **… -> Promote to Production**.
- **Git rollback:** Reset/revert `master` to tag `v1-final` and push.
