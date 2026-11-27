# PRD.md - INDRA. Portfolio v2.0

Version 1.5 (final) · 20 Nov 2026 · Owner: Indra · Target release: 22–23 Nov 2026
Companion documents: `AGENTS.md`, `DESIGN.md`, `ARCHITECTURE.md`.
Marker **[LOCKED]** means a final decision by the owner. Everything else in this file is the working default and is final for v2.0.

---

## 01. Overview
INDRA. is the personal portfolio website of Indra, a UI/UX and Web Designer. v1 was built in Figma Make and edited in Antigravity. v2 is a rebuild from scratch with a new design system, a lighter codebase, and reliable deployment.

Goals:
1. A recruiter understands who Indra is and sees the best proof of work within 60 seconds, on any device.
2. The site looks identical on every device and modern browser.
3. The codebase is small, modular and safe to build with an AI coding agent.
4. Messages from recruiters reach Indra, without exposing his private data.

Release: v2.0 (date reset, see Schedule). Languages (owner decision 26 Nov evening): English is the default and Indonesian is supported under `/id/`; the header switch changes the language, not the theme.

## 02. Problem Statement
- **For visitors:** recruiters review dozens of portfolios in about a minute. They need the name, role, best work and a way to make contact without hunting for them.
- **For the owner (v1 issues):** the site broke on other computers because Git LFS assets did not deploy, fonts only existed on the developer's machine, and files were missing. The code is one 3,472-line `App.tsx` and a CSS file of about 10,000 lines, so AI-assisted edits caused regressions. Some layouts were immature and motion was inconsistent.

## 03. Target Users
| Persona | Who | Needs | Priority |
|---|---|---|---|
| **A: Recruiter / HR** | Screens many portfolios, about 60 seconds each | Name, role, best proof, how to make contact | **Highest** |
| **B: Hiring manager / senior designer** | Judges process and depth | Case studies: problem, role, process, results | High |
| **C: Prospective client / collaborator** | Looks for a freelancer | Real work examples and a quick way to write | Medium |

**Conflict rule: Persona A wins.** If an effect or content slows down or confuses Persona A, drop it.

User stories:
- As A, I want the name, role and proof in the first 5 seconds so I can decide to keep reading.
- As A, I want to see four best projects without opening many pages.
- As B, I want case studies split into scannable blocks.
- As C, I want to send a message from any page without looking for a contact page.
- As any visitor, I want the site to look the same on my laptop, tablet and phone.

## 04. Core Features
Priority: P0 must ship, P1 important, P2 if time allows. Detailed checks are in Section 06.

### Routing and structure
- **CF-1 Path-based navigation (P0).** Routes `/`, `/works`, `/works/<slug>`, `/about`, `/contact`, 404. Hash is used only for in-page anchors (none are required). Header and navigation keep the approved v1 elements with v2 colors. At the top of the page the header has no capsule and follows the page container; after about 80 px it becomes a compact floating blurred pill (reference: Super 8 header) **[LOCKED]**.
- **CF-12 SEO, accessibility basics, 404 (P1).** Per-page title, description, Open Graph image per project, favicon, skip-to-content, styled 404.

### Landing page (60-second funnel)
Section order: 1 Hero (sticky "curtain") → 2 Showcase → 3 About preview → 4 Selected Works → 5 Journey → 6 Footer call-to-action and footer.
- **CF-2 Hero, sticky curtain (P0 content, P1 effects) [LOCKED].** Centred layout from the owner's new layout file (25 Nov). Greeting badge "Hi! I'm Indra, UI/UX Designer", headline "Designing with purpose, crafting clear experiences and usable interfaces." (a lime dot ends it), two calls to action: Explore Works (lime primary, goes to the Selected Works section) and Let's Collaborate! (ghost, arrow, links to `/contact`). The hero stays pinned while the page scrolls over it. Four decorative floating labelled cursors drift on desktop. No location line, no Download CV.
- **CF-3 Showcase (scroll-linked wall) (P1) [LOCKED].** A pure showcase wall (not clickable, no hover) of exactly 9 images in 3 columns of 3 (`1fr 1.8fr 1fr`, 13 px gaps, uniform rectangles), directly below the hero, like the reference at zainal.framer.website. Scroll-linked: the wall zooms out (scale 1.35 to 1) and the columns start with different vertical offsets that line up at the end (reversible). It replaces the earlier "Spread Deck" idea.
- **CF-4 Selected Works: Sticky Stack, 4 projects (P0 content, P1 effect) [LOCKED].** Style: stacked tabs. Cards stick with an offset so every covered card keeps a visible tab strip (round project icon, short title, 1–3 category pills); covered cards shrink slightly and darken (depth effect; reference oaksun.studio), and on desktop a small "Open" label follows the cursor over a card. Categories are chosen per project from a fixed list (for example UI/UX, UI Design, Web Design, Mobile App, System, Visual Identity), maximum 3. The 01/02 numbering is not used **[LOCKED]**. Projects: KRIS, Turahan, E-Kepegawaian UNY, Kemenag Kab. Bantul Portal. Order: KRIS, E-Kepegawaian, Kemenag Bantul, Turahan. A **See All Work** pill button sits below the last card, outside the stack (not a card, never sticky), and links to `/works` **[LOCKED]**.
- **CF-7 About and Journey (P1).** About Me preview from the owner's new layout: portrait (4:5), "Who is Indra?", paragraph, More About Me button, six skill chips. No stats row (the numbers were never confirmed). The Journey is the new "My Growth & Career Journey" row list: date, bold role, organisation, arrow circle; hairline dividers; hovered row gets a surface background, lime role and a lime arrow circle. 5 entries on the landing page with a "View full journey" button; full list on `/about` (the rest of `/about` is unchanged). Content must match the owner's CV and v1 data. No Download CV, no KKN entry.

### Works pages (`/works` and `/works/<slug>`)
The Selected Works section on the landing page (CF-4) is separate from these pages.
- **CF-5 Works Archive (P0) [LOCKED, no Spread Deck].** A single grid of image cards with short filter pills under the page title (reference: the owner's Super 8 style Works page): All, Projects, Case Studies, Explorations (an empty category pill is not shown). Two-column grid (one column on phone); each card has a 4:3 image and an overlaid name pill with 1 to 2 category words; scrolled normally without sticky stacking. Details in `DESIGN.md`. Projects: KRIS, E-Kepegawaian, Kemenag Bantul, Senopati. Case Studies: Turahan, SmarLo, SkuyLomba. Explorations: added when the owner provides them.
- **CF-6 Case Study, detail template (P0).** `/works/<slug>` follows the owner's detail template from his new layout file (26 Nov): header (name, tags, summary, year, timeline, services, live link), 16:9 hero image, optional brand boxes (logo, colours, fonts), Challenges, Solutions, optional result image, Results (key sentence, paragraph, up to three measured metrics), More works, then the site footer. Blocks without data are hidden. It replaces the earlier sticky split-screen design.

### Contact
- **CF-8 Contact page and footer (P0) [LOCKED].** A dedicated `/contact` page (reference: the owner's contact image, 25 Nov) with the heading "Let's talk about your next project.", a form (Your name, Email, "I'm interested in" select defaulting to "UI/UX Design", Your message) and a lime "Stay connected" card with Dribbble, LinkedIn and Instagram links (Behance only if the owner supplies a URL). Every page except `/contact` ends with a footer call-to-action ("Got a project? Let's talk." and a "Start a conversation" button to `/contact`), then a footer row: "© 2026 Indra · Bogor, Indonesia" and Works, About, Contact links. No email address, no Download CV. The form sends through a Vercel function to Resend. Secrets live only in Vercel environment variables.

### Language
- **CF-10 English and Indonesian (P1, after the landing, works, about and contact pages are built) [LOCKED].** Owner decision 26 Nov evening: the header switch is a language switch (EN | ID) instead of a theme toggle. English is the default (`/`), Indonesian lives under `/id/` (`/id`, `/id/works`, `/id/works/<slug>`, `/id/about`, `/id/contact`). UI strings (nav, buttons, labels, form, footer, errors) live in `src/i18n/ui.js` in both languages; an agent may draft the Indonesian UI strings, flagged for owner review. Content text (project summaries, case studies, journey summaries, process steps, the about paragraph) is written by the owner: an Indonesian text is a field `id` next to `en`; nothing in Indonesian is invented. While an `id` text is missing the page shows the English text. The language switch is a plain link to the equivalent URL; no auto-redirect, no cookie.

### Design and quality
- **CF-9 New design system, two themes (P0 dark, P1 light).** Owner palette "Ink + Lime" (25 Nov): near-black dark theme with a lime accent, warm off-white light theme (lime text darkens to #4A6600), following the device theme only (no toggle). Lime is only for action and highlight. Bricolage Grotesque / Instrument Sans only (from the owner's new layout), Fibonacci spacing, fluid type, dark and light token sets. Details in `DESIGN.md`. If time runs out, light theme ships in v2.1 without delaying release.
- **CF-10 Fully responsive layout (P0).** Desktop, tablet and phone are designed separately, not shrunk from desktop.
- **CF-11 Motion system (P1).** Four motion types (heading wipe, reveal, media dim-to-bright, read focus) with shared tokens, plus the hero curtain, floating cursors, Sticky Stack and Showcase. No smooth-scroll library. Reduced-motion fallbacks everywhere.
- **CF-13 Performance budget (P0).** Treated as a feature because the Lighthouse targets depend on it.

## 05. User Flow
**Flow A: Recruiter (60 seconds)**
1. Opens the link and sees name, role, proof chips and two buttons without scrolling.
2. Scrolls through the Showcase and About preview for an overall impression.
3. Reaches Selected Works and opens a project card.
4. Reads the case-study overview and results, then returns.
5. Opens `/contact` from the footer call-to-action and sends a message, or opens LinkedIn from "Stay connected".

**Flow B: Hiring manager**
1. Opens `/works`, scans the grid and uses the filter pills (Projects, Case Studies, Explorations).
2. Opens a case study and reads header details, challenges, solutions and results, then moves to a next project.
3. Opens the next project from the "Next project" card, or opens `/about` for the journey.
4. Sends a message from `/contact`.

**Flow C: Prospective client**
1. Lands on a shared project link (`/works/<slug>`).
2. Checks that the project is a real project (badge).
3. Uses the "Contact" button in the header to open `/contact` and sends an inquiry.

**Contact submission**
1. Visitor fills Your name, Email, "I'm interested in" (select) and Your message.
2. Inline validation runs; button is disabled only while sending.
3. Request goes to `/api/contact`; the visitor sees sending, then success or an error with retry and a LinkedIn fallback link.

## 06. Acceptance Criteria
**CF-1 Routing**
- [ ] `/works/<slug>` opens from a direct link and on refresh without a 404.
- [ ] Each page has its own `<title>`. Focus and scroll follow browser defaults (every route is a full page load); no script moves focus. Skip-to-content is available.
- [ ] Browser back and forward work.
- [ ] The header "Contact" button and the hero "Let's Collaborate!" button open `/contact` on every page.
- [ ] Header and navigation layout is not redesigned (v1 capsule). After about 80 px of scroll the header becomes a compact blurred pill and returns at the top; only `transform` and `opacity` animate; reduced motion changes it without animation.

**CF-2 Hero**
- [ ] Name, role and both buttons are visible without scrolling at 1366×768 and 390×844.
- [ ] Every proof chip and number is true and verifiable.
- [ ] The hero is sticky and the sheet (Showcase onward) scrolls over it; the hero content fades and shrinks slightly while covered; static without support.
- [ ] Floating labelled cursors (4) show only on desktop with a fine pointer and without reduced motion; the hero is complete without them.
- [ ] Headline intro (word rise) finishes within 2.5 s and has a failsafe; the greeting badge, headline and both buttons are visible without scrolling.

**CF-3 Showcase**
- [ ] Exactly 9 images in 3 columns of 3 (`1fr 1.8fr 1fr`, 13 px gaps, uniform rectangles), full width; scale 1.35 to 1 with column offsets -55 / +89 px to 0; reversible on scroll up.
- [ ] Not interactive: no links, no hover, no focus stops; `aria-hidden`.
- [ ] Only `transform` is animated.
- [ ] Images ≤ 40 KB each, lazy loaded, size reserved (no layout shift).
- [ ] Phone: parallax weakened or off. Reduced motion: static.
- [ ] Loads after the hero and does not affect hero LCP.

**CF-4 Selected Works**
- [ ] Exactly 4 project cards and no fifth card; each project card has a tab strip (round icon with logo or initials, short title, 1–3 category pills) and a 16:10 image, and the whole card links to its case study.
- [ ] Uses `position: sticky` and `transform`/`opacity`, computed in one rAF loop.
- [ ] Falls back to a plain vertical list at 720 px and below, with reduced motion, or without JavaScript.
- [ ] Whole card is clickable and keyboard accessible.
- [ ] On desktop (hover and fine pointer) an "Open" label follows the cursor over a card; it is off on touch and with reduced motion. Covered cards shrink slightly (about 0.96 per level) and darken, `transform`/`opacity` only.
- [ ] The "See All Work" button below the stack goes to `/works`. It is a normal outlined pill button outside the stack (not sticky, not a card), always visible after the last card, never covered by the "Open" label, and a full-width button in the plain-list fallback. There is no "More Works" link in the section header.

**CF-5 Works Archive**
- [ ] Filter pills (All, Projects, Case Studies, Explorations) toggle card visibility without a reload; "All" is selected by default; a pill with no entries is not rendered; pills are buttons with `aria-pressed`; with JS off every card shows.
- [ ] Every project entry is a link with a clear accessible name (title and type) and is keyboard focusable.
- [ ] Each card shows a 4:3 image with an overlaid pill (project name and 1 to 2 category words); every card has the same layout. Two columns from 768 px, one column below.
- [ ] Hover or preview effects have a touch equivalent (a visible thumbnail) and never hide the project title.

**CF-6 Case Study**
- [ ] The page follows the owner's detail template (DESIGN.md "Case Study"): header with name, tags, summary and a meta list (year, timeline, services, live link), 16:9 hero image, optional brand boxes, Challenges, Solutions, optional result image, Results with up to three measured metrics, More works.
- [ ] Every template block always renders (26–27 Nov owner decision, so the page matches his layout file); missing data shows neutral placeholders only (dummy tile, skeleton bars, em dash "—" in meta rows); no invented text ships; `check:data` lists the missing fields per project.
- [ ] Reading width 60–75 characters; images keep consistent ratios; phone is a single column with no horizontal scroll.
- [ ] No "TBD" or placeholder text and no repeated cover image across projects in production.
- [ ] A "Next project" card closes the page.

**CF-7 About and Journey**
- [ ] Journey rows: 5 entries on the landing page and the full list on About, from one data file; hover and focus show the surface, lime role and arrow; the arrow circle fills lime on hover; rows reveal with a stagger.
- [ ] Names, roles and years match the owner's CV and v1 data. Entries (from v1): Kemenag Kab. Bantul, IT Intern (UI Design), Feb–Apr 2025; Infinite Learning, UI/UX Design Mentee (Independent Study Program), Feb–Jun 2024; UNY Research Innovation & Industry Expo, Web & IT Team Member, Sep–Nov 2023; UNY, RKSIU, IT Team Member and UI/UX Designer, Feb–Dec 2023; Universitas Negeri Yogyakarta, Student (Informatics Engineering Education), Aug 2021–Dec 2025. Further entries (for example Senopati Skin Center, the second independent study) are added only when the owner confirms them.
- [ ] About shows the "My Work Process" section (4 numbered cards, copy from the owner's v1) between the story and the full Journey; wording matches v1 and is read from `site.js`.
- [ ] A missing logo is replaced with initials; no broken-image icons.

**CF-8 Contact and footer**
- [ ] Fields: Your name, Email, "I'm interested in" (select, default "UI/UX Design", allow-listed values), Your message; inline validation (email format, message 10–2000 characters); labels above every field.
- [ ] Sends to `/api/contact` with sending, success and error states; error offers retry and a LinkedIn link.
- [ ] Honeypot field and rate limit are active; server validates again.
- [ ] Footer is one bounded rounded panel with a lime highlight line on its top edge: CTA block (hidden on `/contact`), divider, then "© 2026 Indra · Bogor, Indonesia", Works, About, Contact and a back-to-top button. The footer call-to-action is hidden on `/contact`. "Stay connected" on `/contact` lists Dribbble, LinkedIn, Instagram (Behance only with a real URL). No email, no CV link.
- [ ] Lime appears only on: one primary button per screen in page content (plus the lime header Contact button), one highlight phrase per headline, timeline line, focus rings, and the "Stay connected" card. No lime text on the light theme except #4A6600.
- [ ] No secret, email address or API key in the repository, HTML or client scripts.
- [ ] One real test message is received in the owner's inbox before release.

**CF-9 Design system and themes**
- [ ] No literal color, spacing, radius or shadow values in components.
- [ ] Both themes pass text contrast 4.5:1 and Lighthouse Accessibility ≥ 95.
- [ ] Theme follows the visitor's system setting only (CSS `prefers-color-scheme`); there is no theme toggle, no `localStorage` and no theme script, so there is no flash.
- [ ] Language switch (EN | ID) is a link pair to the same page in the other language; `/` and `/id/` both work for every route; `lang`, `hreflang` and canonical are correct; missing Indonesian text falls back to English and is reported by `check:data`.
- [ ] Grain is a static SVG tile ≤ 2 KB with no `mix-blend-mode`.
- [ ] Only the two approved font families are used (Bricolage Grotesque, Instrument Sans).

**CF-10 Responsive**
- [ ] No horizontal scroll from 320 to 1920 px and at 90–150% zoom.
- [ ] Touch targets ≥ 44 px.
- [ ] Phone and tablet layouts follow the guidance in `DESIGN.md`.

**CF-11 Motion**
- [ ] Effects play once per visit and do not re-hide on scroll up.
- [ ] The four motion types are not used on header or form fields (the header scroll state is separate); the footer has only the motion listed in DESIGN.md "Footer".
- [ ] If JavaScript or the observer fails, all content is visible after 2.5 s.
- [ ] Reduced motion: opacity changes only, no parallax, no stack scaling, no floating cursors, no curtain scale.
- [ ] Only `transform`, `opacity` and `clip-path` are animated.

**CF-12 SEO, accessibility, 404**
- [ ] Every page and project has title, description and Open Graph tags (image per project) and a favicon.
- [ ] Keyboard-only use works with a visible focus ring; the mobile menu closes with Esc.
- [ ] Unknown routes show the styled 404 page.

**CF-13 Performance budget**
- [ ] Initial JS ≤ 100 KB gzip, CSS ≤ 30 KB gzip, hero image ≤ 150 KB, first screen ≤ 500 KB.
- [ ] All images go through Astro's `<Image />` (`astro:assets`, sources in `src/assets`) so they become AVIF/WebP with `srcset`; fonts are self-hosted `woff2` with two files preloaded.
- [ ] The hero image uses `fetchpriority="high"` and `loading="eager"`; other images are lazy.

**Data and content integrity**
- [ ] Project and experience data live in `src/data/`, not in components.
- [ ] The build-time data check fails on "TBD", "lorem", missing cover/summary/result/type, duplicate slugs, or a number of featured projects other than 4.
- [ ] A broken image or logo shows a fallback, never a broken icon.

## 07. Out of Scope
| Item | Status |
|---|---|
| Spread Deck, Download CV, email address in footer | **OUT** (owner decision) |
| CMS dashboard (project data stays in static files) | **OUT** |
| Self-built email backend (Resend via one Vercel function is used) | **OUT** |
| Languages beyond English and Indonesian | **OUT** |
| Laravel / PHP, hash routing, heavy animation or 3D libraries (GSAP, Framer Motion) | **OUT** |
| Docker | **OUT** (not needed for a static Vercel site) |
| Process and Architecture blocks for projects without material | v2.1 |
| Light theme, if schedule slips | v2.1 |
| Extra call-to-action cards | v2.1 |
| Testimonials, project search | LATER |

Guard rules:
- **Locked:** site name INDRA., the two fonts (Bricolage Grotesque, Instrument Sans), copy tone, project names, header and navigation design, persona priority, and every decision marked LOCKED in this file.
- **Free to design in v2:** page layouts not covered above, following `DESIGN.md`.
- Changes outside the Core Features list go to v2.1 or LATER; the agent must propose them instead of building them.

## 08. Success Metrics
| Metric | Target |
|---|---|
| Lighthouse Performance | ≥ 95 desktop, ≥ 90 mobile (measure mobile first) |
| Lighthouse Accessibility | ≥ 95 in both themes |
| FCP / LCP / CLS | < 1.5 s (desktop) / < 2.5 s on 4G (mobile) / < 0.1 |
| Asset budget | As in CF-13 |
| Cross-device parity | Zero broken fonts, images or layouts when opened on one other laptop, one tablet and one phone |
| 60-second test | 5 people unfamiliar with the site can name Indra's role and one best project after 60 seconds |
| Contact | A real test message from the production site reaches the owner's inbox |
| Content integrity | Zero placeholder or "TBD" text on production |
| Release | Live on 22–23 Nov 2026 |

## 09. Non-Functional Requirements
**Performance:** no heavy animation libraries; transitions use CSS and small vanilla JavaScript.

**Compatibility:** Chrome/Edge 111+, Firefox 115+, Safari 16.4+. Progressive enhancement: with JavaScript failing, content remains readable as a normal page. No asset depends on a developer machine (no local paths, no Git LFS for web assets, no fonts installed only locally). Fonts use `font-display: swap` with size-matched fallbacks.

**Accessibility:** semantic headings, keyboard operation with `:focus-visible`, text contrast ≥ 4.5:1, `alt` text on content images, reduced motion respected; Sticky Stack usable without a mouse; the mobile menu traps focus while open.

**Code quality:** components under 400 lines, content in data files, a single token source, lint, data check and build pass in CI on every push, one lockfile.

**Security and privacy (frontend rules by the owner) [LOCKED]:**
1. No `<script is:inline>`. All client scripts use the standard `<script>` tag so Astro/Vite bundles and minifies them. There is no exception any more (the theme script was removed on 26 Nov because the theme toggle was removed).
2. No `.innerHTML` and no `set:html`. Dynamic or user-provided data uses `.textContent` / `.innerText` to prevent XSS.
3. Secrets are processed only in the server function (`api/contact.js`), never in client scripts. Astro frontmatter is not a safe place for secrets either, because on a static build its output is written into the HTML. (This rewords the owner's original rule 3, which named frontmatter as the safe place.)
4. No secrets in the repository; `.env` is git-ignored; endpoint and keys come from environment variables; honeypot and rate limit on the form.
5. The owner's email, phone and home address never appear on the site. No third-party tracking without approval.

## 10. Technical Decisions [LOCKED]
| Area | Decision |
|---|---|
| Framework | Astro, static output |
| Styling | Tailwind CSS v4 with one token source |
| Language | Vanilla JavaScript (no TypeScript) |
| Routing | Path-based; hash only for in-page anchors |
| Form | Form → Vercel serverless function `/api/contact` → Resend; keys in Vercel environment variables |
| Hosting | Vercel; repo `indsptrs/Portofolio`; CI on GitHub Actions (Ubuntu) |
| Assets | Normal Git (no LFS); self-hosted `woff2`; images via Astro `<Image />` |
| Branching | New clean branch `v2`; v1 on `master` stays live until v2 passes the release checklist |

## 11. Schedule
| Date | Result |
|---|---|
| 19 Nov (deadline) | PRD, AGENTS, DESIGN, ARCHITECTURE done |
| 19–21 Nov | Build with Antigravity, P0 first (setup, tokens, landing, Works, case study, form) |
| 21–22 Nov | P1 (effects, Showcase, motion, light theme) and cross-device tests |
| 22–23 Nov | Release. If time runs out, P1 effects are dropped first, never content or the form |

## 12. Risks
| # | Risk | Mitigation |
|---|---|---|
| R1 | The 4-day build window is very tight | P0 first; scope locked; small tasks with checkpoints |
| R2 | Effects lag on cheap phones and old office laptops | `transform`/`opacity` only, one rAF loop, lighter version on touch, measure each effect |
| R3 | The AI agent changes layout or adds features (as in v1) | `AGENTS.md`, acceptance criteria per task, separate branch, checkpoint after each task |
| R4 | Assets or fonts fail to deploy again | No LFS, self-hosted fonts, CI build, test on another device before release |
| R5 | Form fails or receives spam | Honeypot, rate limit, LinkedIn fallback, one real test before release |
| R6 | No email or CV on the site; contact depends on the form and social links | Test the form thoroughly; revisit CV access in v2.1 if recruiters ask |
| R7 | Missing content (KRIS and Turahan stories, unique images, measured results) | Case-study blocks render only with data; do not release with placeholders |
| R8 | Light theme doubles design and test effort | Dark first; light is P1 with v2.1 fallback |
| R9 | Long case-study text hurts readability | Short paragraphs, 60–75 character measure, controlled image heights |
| R10 | Font licenses (Bricolage Grotesque and Instrument Sans, both SIL OFL) | Keep the license files with the fonts |
| R11 | v1 stays live while v2 is built | Keep v1 until v2 passes the checklist; tag `v1-final` |

## 13. Content Plan
The build does not wait for content. Content is added after setup, and missing content is hidden rather than faked.

| Content | Where it is used | Rule until it is provided |
|---|---|---|
| Project data and images for the 4 featured projects | Selected Works, Works, case studies | Data file entries are added as they are ready; placeholders are allowed in development only |
| KRIS and Turahan case-study text | Case study blocks | Blocks without text are hidden |
| Experience entries (from the owner's CV) | Journey, About | Entries without confirmed data are not shown |
| Logos | Tool and organisation marks | Initials fallback |
| Font files (`woff2`) | `public/fonts/` | Fallback font stack until the files are added |
| Vercel environment variables | Contact function | Needed from Task 8 |

Decisions fixed for v2.0: palette Option B; tablet and phone follow the written guidance in `DESIGN.md` (no Figma file); the strict content check (`check:data --strict`) runs only for release, while development shows warnings.
