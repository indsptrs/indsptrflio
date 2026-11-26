# AGENTS.md - Portfolio V2 (UI/UX Designer)

## 01. Project Overview
This project is a multi-page portfolio website ("INDRA.") for a UI/UX Designer.
It is a static site with one serverless endpoint (contact form). The primary audience is recruiters (Persona A) who give the site about 60 seconds. When a decision conflicts, Persona A wins.

Read these documents before implementing anything:
- PRD.md (what to build, acceptance criteria, scope)
- DESIGN.md (tokens, components, themes, motion)
- ARCHITECTURE.md (structure, data, routing, form function, security, CI)

If documents conflict, stop and ask. Do not pick silently.

## 02. Tech Stack
- Astro (static output, file-based path routing)
- Tailwind CSS v4 (tokens defined once in `@theme`)
- Vanilla JavaScript (ES modules, no TypeScript, no React/Vue)
- HTML5, semantic
- One Vercel serverless function (`api/contact.js`) that sends mail through Resend
- Hosting: Vercel. Source: GitHub. CI: GitHub Actions (Ubuntu)

Not allowed: Laravel/PHP, Blade, hash-based routing, Docker, GSAP, Framer Motion, any heavy animation or 3D library.

## 03. Coding Rules
- Use semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `footer`, proper heading order).
- Use descriptive variable and function names. Write comments only where intent is not obvious.
- Components stay under 400 lines. Split before exceeding.
- All content (projects, experience, site info) lives in `src/data/`, never hard-coded inside components.
- Use Tailwind utility classes first. Custom CSS is allowed only in `src/styles/global.css` for: `@theme` tokens, `@font-face`, the SVG grain texture, keyframes, and the theme variable sets. No other custom CSS.
- Never write literal color, spacing, radius or shadow values in components. Use tokens from `DESIGN.md`.
- Only these two font families: Bricolage Grotesque (display) and Instrument Sans (body, UI). Fonts are self-hosted `woff2` in `public/fonts/` and loaded with `@font-face` and `font-display: swap`.
- Animate only `transform`, `opacity`, `clip-path`. Never animate `width`, `height`, `top`, `left`, `margin`.
- Every image has `alt` (empty `alt=""` only for decorative), explicit `width`/`height` or `aspect-ratio`, and a fallback if it fails to load. No broken-image icons, no logos that can 404 (use initials as fallback).
- Utilize Astro's native `<Image />` component from `astro:assets` for automatic AVIF/WebP optimization and responsive rendering, rather than standard HTML `<img>` tags. Source images live in `src/assets/images/` (not `public/`) so Astro can process them. For the hero image, override the default with `loading="eager"` and `fetchpriority="high"`.
- Never use `.innerHTML` or Astro `set:html`. Use `.textContent` / `.innerText` or DOM creation methods.
- Never use `<script is:inline>`. Use the standard `<script>` tag so Astro/Vite bundles and minifies it. There is no exception.
- Keep one lockfile. Do not edit `package-lock.json` by hand.

## 04. Project Structure
```
/
├─ api/
│  └─ contact.js            # Vercel function: validate, honeypot, rate limit, send via Resend
├─ public/
│  ├─ fonts/                # self-hosted woff2 (never Git LFS)
│  └─ og/                   # Open Graph images per page/project (plain files)
├─ src/
│  ├─ assets/images/        # source images, processed by astro:assets <Image />
│  ├─ pages/                # index, works/index, works/[slug], about, 404
│  ├─ layouts/              # BaseLayout (head, lang + hreflang, header, footer CTA, footer)
│  ├─ components/
│  │  ├─ layout/            # Header, Footer (CTA + row), ContactForm
│  │  ├─ sections/          # Hero, ArtWall, AboutPreview, SelectedWorks, Journey
│  │  └─ ui/                # Button, Card, Tag, LanguageSwitch, MobileMenu
│  ├─ data/                 # projects.js, experience.js, site.js
│  ├─ scripts/              # scroll-loop.js, hero-cursors.js, sticky-stack.js, parallax-wall.js,
│  │                        # mobile-menu.js, reveal.js,
│  │                        # contact-form.js
│  └─ styles/global.css     # tokens, font-face, grain, keyframes, theme sets
├─ scripts/                 # check-data.mjs (build-time content check)
├─ .github/workflows/ci.yml # install, lint, check:data, build on every push
├─ vercel.json              # security headers
├─ .nvmrc                   # pinned Node version
├─ .env.example             # variable names only, never values
├─ PRD.md  AGENTS.md  DESIGN.md  ARCHITECTURE.md
└─ astro.config.mjs
```
Do not create files outside this structure without asking. Standard tooling files are allowed without asking: `package.json`, `package-lock.json`, `.gitignore`, `.nvmrc`, `astro.config.mjs`, `eslint` config, `.env.example`.

## 05. Animation, Performance & Theme Rules
- Scroll-bound mechanics (Sticky Stack, Showcase wall) share one `requestAnimationFrame` loop and read layout once per frame.
- Use `IntersectionObserver` for reveal effects and lazy behaviour.
- `loading="lazy"` on every image except the hero image, which uses `fetchpriority="high"`.
- Respect `prefers-reduced-motion`: no parallax, no sticky stack scaling, opacity-only reveals. Content must always remain visible if JS or the observer fails (2.5 s failsafe).
- Floating hero cursors run only for `pointer: fine`, width ≥ 900 px and not reduced motion. Hero is complete and readable without them. No smooth-scroll library (no Lenis), no GSAP, no Framer Motion.
- Motion tokens: easing `cubic-bezier(.22,1,.36,1)`, durations 500/800/1000 ms, stagger 80 ms, reveal distance 24 px (16 px phone). Effects play once per visit. Not used on header or form fields; the footer has only the motion listed in DESIGN.md.
- Budgets (build fails review if exceeded): initial JS ≤ 100 KB gzip, CSS ≤ 30 KB gzip, hero image ≤ 150 KB, first screen ≤ 500 KB, Showcase thumbnails ≤ 40 KB each.
- Images: rendered through `<Image />`, which outputs AVIF/WebP with `srcset`. Preload only two font files.

### Themes (Dark and Light)
- One token set with two value sets: dark on `:root`, light inside `@media (prefers-color-scheme: light)`. No `data-theme` attribute. Dark is the primary theme and is built and tested first. Light follows.
- The theme follows the visitor's system preference only. There is no theme toggle and no theme script. The header switch is the language switch (EN | ID); see ARCHITECTURE.md "Language (i18n)".
- Both themes must pass text contrast 4.5:1 and Lighthouse Accessibility ≥ 95.
- Never write theme-specific literals inside components.

## 06. Security & Secrets
- Never commit secrets. `.env` is in `.gitignore`; `.env.example` lists names only: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `ALLOWED_ORIGINS`.
- Secrets are read only inside `api/contact.js` through `process.env`. Never in client scripts and never in Astro frontmatter that renders to HTML (static builds embed frontmatter output in the HTML).
- Never print, log or echo secret values. Never ask the user to paste a key into chat.
- The contact function must validate input server-side, enforce a honeypot field and a simple rate limit, and return generic errors.
- Do not display the owner's email, phone number or home address anywhere on the site.
- No third-party trackers without approval.

## 07. Testing Rules
- Run lint and build after every change. Never claim a check passed unless it was actually run.
- Verify at widths 320, 390, 768, 1024, 1366, 1440, 1920: no horizontal scroll.
- Verify keyboard-only use (`:focus-visible`, Esc closes the mobile menu) and reduced motion.
- Verify both themes before marking a UI task done.
- Run Lighthouse on the production build; report Performance and Accessibility numbers per page.
- The agent has no browser. If a visual or interaction cannot be verified by code or build, say so and list what the user must check by eye. Do not claim it looks correct.

## 08. Workflow
Work in small tasks on branch `v2`. v1 on `master` stays live until v2 passes the PRD Acceptance Criteria (Section 06) and the release checklist in ARCHITECTURE.md (Section 09).

For every task:
1. Read PRD.md, DESIGN.md, ARCHITECTURE.md and the acceptance criteria (AC) for this task.
2. Inspect the existing code before writing.
3. State the plan in 3–6 lines (files to touch, what will not be touched).
4. Implement the smallest complete solution.
5. Run `npm run lint` and `npm run build`. Report the real results.
6. Summarise changes against the AC, one line per AC (met / not met).
7. Stop and wait for feedback. Do not start the next task.

Task order:
1. Setup: Astro, Tailwind v4, tokens, fonts, BaseLayout, CI.
2. Header, Footer (CTA + row), `/contact` page (UI only).
3. Landing: Hero, About preview, Selected Works (Sticky Stack, 4 projects), Journey. Wait for feedback.
4. Hero curtain, floating cursors and Showcase wall (scroll-linked).
5. Works index (one grid with filter pills: All, Projects, Case Studies, Explorations).
6. Case Study template (owner's detail template) and project data.
7. About page.
8. Contact function `api/contact.js` and form wiring; real test send.
9. Motion system pass, light theme pass, SEO/OG, 404.
10. Performance, accessibility and cross-device checks.

## 09. Restrictions
- Do not introduce new dependencies or libraries without permission.
- Do not generate massive code blocks at once; execute step by step.
- Do not change locked decisions: site name INDRA., the two fonts, copy tone, project names, header/navigation design once approved, persona priority.
- Do not change a layout that has been approved. Fix only what is wrong, and say what you changed.
- Do not add features outside the PRD Core Features (Section 04); propose them instead.
- Do not invent content, numbers, results, logos, testimonials or links. Missing data stays hidden or is requested; no "TBD" or lorem ipsum may reach production.
- All content about the owner (names, roles, dates) must match the owner's CV.
- No Git LFS for web assets. No absolute local paths. No fonts relying on the developer's machine.
- Ask for clarification if requirements conflict.
