# DESIGN.md - Portfolio V2 ("INDRA.")

Read with PRD.md and AGENTS.md. Palette status: **owner palette "Ink + Lime" (decided 25 Nov) is final.** Switching palette means changing values in Section 02 only; no component may change.

## 01. Design Direction
Create a high-end, editorial and tactile interface.
Style: Tactile Minimalism 2026, with a dark theme as primary and a light theme as secondary.
Vibe: deep, quiet, physical and highly legible, in the spirit of tools like Raycast (near-neutral black, hairline borders, soft glow), but with INDRA's own lime accent.
- Avoid clutter, noisy backgrounds and unnecessary borders.
- Quiet, purposeful physics: subtle lift, soft glow, no bounce.
- Grain: a small static SVG tile (≤ 2 KB) as a background texture at 3–5% opacity. **No `mix-blend-mode`, no full-screen blended overlay.** Opacity is set per theme.
- Persona A (recruiter) wins: if a visual effect slows or confuses the first 60 seconds, drop the effect.

## 02. Color Tokens
Colors are CSS variables. Dark values sit on `:root`; light values are redefined inside `@media (prefers-color-scheme: light) { :root { ... } }`. There is no theme toggle and no `data-theme` attribute (owner decision 26 Nov: the header switch is the language switch, see "Language Switch"). They are mapped into Tailwind v4 with `@theme inline`. Never use literal hex codes inside components.

Token names (utility examples): `ink` → `bg-ink`, `surface` → `bg-surface`, `surface-2` → `bg-surface-2`, `line` → `border-line`, `line-strong` → `border-line-strong`, `fg` → `text-fg`, `muted` → `text-muted`, `accent` → `bg-accent` (fill only), `accent-text` → `text-accent-text` (lime used as text, borders, lines and rings), `on-accent` → `text-on-accent`, `success` → status dot.

```css
:root {
  --ink: #0A0A0C;          /* page background */
  --surface: #131318;      /* cards, nav pill, inputs */
  --surface-2: #1C1C23;    /* hover, avatar, secondary boxes */
  --line: #2A2A33;         /* card and divider lines */
  --line-strong: #3A3A45;  /* ghost button, input border */
  --fg: #F5F5F7;           /* primary text */
  --muted: #A8A8B3;        /* secondary text (never lighter-contrast than this) */
  --accent: #C6F432;       /* lime fill: primary button */
  --accent-text: #C6F432;  /* lime as text, focus ring, highlight phrase */
  --on-accent: #0A0A0C;    /* text on lime */
  --success: #34D399;      /* "available" status dot */
  --grain-opacity: 0.05;
  color-scheme: dark;
}
@media (prefers-color-scheme: light) { :root {
  --ink: #F6F6F1;
  --surface: #FFFFFF;
  --surface-2: #EEEEE6;
  --line: #D6D6CB;
  --line-strong: #BDBDB0;  /* assumption: owner gave no light value; see rules */
  --fg: #181812;
  --muted: #52524C;
  --accent: #C6F432;       /* still only a fill, always with dark text */
  --accent-text: #4A6600;  /* lime as text on light */
  --on-accent: #0A0A0C;
  --success: #0F7B55;      /* assumption: darker green so it reads on light */
  --grain-opacity: 0.035;
  color-scheme: light;
} }
@theme inline {
  --color-ink: var(--ink);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-fg: var(--fg);
  --color-muted: var(--muted);
  --color-accent: var(--accent);
  --color-accent-text: var(--accent-text);
  --color-on-accent: var(--on-accent);
  --color-success: var(--success);
}
```
The theme follows the device (`prefers-color-scheme`) only; there is no theme toggle, no `localStorage` and no theme script (owner decision 26 Nov). The light values for `line-strong` and `success` are not in the owner's table; they are marked as assumptions and can be changed in this block only.

Lime rules (owner):
- Lime is only for action and highlight: one primary button per screen (plus the header Contact button), one phrase per headline (the highlighted words), the selected Works filter pill, hero glow and cursor tags, small dots, focus rings.
- Never use lime as a large background area. Exception: a purposeful block such as the "Stay connected" card on `/contact`.
- Lime as **fill** (`bg-accent`) always carries `text-on-accent`. Lime as **text or line** uses `text-accent-text` / `border-accent-text`. Never put `#C6F432` on a light surface as text, border or ring.
- Secondary text is `muted` (#A8A8B3 in dark) and is never made fainter with opacity or a darker value.
- Primary button: `bg-accent text-on-accent`. Ghost button: transparent, 1 px `line-strong` border, `fg` text, hover `bg-surface-2`.
- Status dot "available": `success`.
- Measured contrast (WCAG). Dark: fg/ink 18.2, fg/surface 17.0, muted/ink 8.4, muted/surface 7.9, muted/surface-2 7.2, accent/ink 15.4, accent/surface 14.5, accent/surface-2 13.2, on-accent/accent 15.4, success/ink 10.3. Light: fg/ink 16.4, fg/surface 17.8, muted/ink 7.3, muted/surface 7.9, muted/surface-2 6.7, accent-text/ink 6.1, accent-text/surface 6.6, accent-text/surface-2 5.6, on-accent/accent 15.4. All text pairs ≥ 4.5.
- Known gap (owner palette): `line-strong` on `ink` is 1.8:1 in dark, below the 3:1 that WCAG 1.4.11 asks for on input borders. Every field therefore also has a visible label above it (never placeholder only), a `surface` fill, and a 2 px `accent-text` focus ring (≥ 3:1) so the field is identifiable. Revisit if the owner wants a stronger border.
- Any new color must be added here with its contrast checked in both themes.

## 03. Typography
Two font families only (owner decision, 25 Nov, taken from the new layout). Self-hosted `.woff2` (variable fonts) in `public/fonts/`, `@font-face` with `font-display: swap`. No Google Fonts in production, no CDN. Source of the files: npm packages `@fontsource-variable/bricolage-grotesque` and `@fontsource-variable/instrument-sans` (both SIL OFL); copy the latin `woff2` files into `public/fonts/`, then remove the old Mona Sans Expanded, Satoshi and Inter files and their `@font-face` rules. Preload only the two latin files used above the fold.

| Token | Family | Usage | Weights |
|---|---|---|---|
| `font-display` | "Bricolage Grotesque", Helvetica Neue, Arial, sans-serif | All headings (h1 to h3), project and card titles, logo, big numbers | 500, 700, 800 |
| `font-sans` | "Instrument Sans", Helvetica Neue, Arial, sans-serif | Body, UI, buttons, metadata, tags, navigation, form fields | 400, 500, 600 |

Heading rules: h1 800, h2 700, h3 700; line-height 1.05, tracking -0.03em, `text-wrap: balance`. Buttons: `font-sans` 600.
- Provide a fallback stack with `size-adjust`/`ascent-override` so layout does not shift when fonts load.
- Fluid scale with `clamp()` (ratio about 1.25 on phone to 1.333 on desktop):

| Token | Size |
|---|---|
| `text-xs` | clamp(0.75rem, 0.73rem + 0.1vw, 0.8125rem) |
| `text-sm` | 0.875rem |
| `text-base` | 1rem (body, leading 1.6) |
| `text-lg` | clamp(1.125rem, 1.05rem + 0.35vw, 1.333rem) |
| `text-xl` | clamp(1.5rem, 1.3rem + 1vw, 2rem) |
| `text-2xl` | clamp(2rem, 1.5rem + 2.2vw, 3rem) |
| `text-3xl` | clamp(2.75rem, 7vw, 5.25rem) (page titles and footer headline) |
| `text-hero` | clamp(2rem, 6.2vw, 5.25rem) (hero only; 84px from about 1355 px wide; 32px at 390) |

- Headings: `text-wrap: balance`, tight tracking on display. Body measure 60–75 characters (case-study text).
- One highlight rule: one phrase per headline uses `accent-text`; one H2 weight site-wide.

## 04. Layout & Spacing
- Canvas 1440 px; content container max 1280 px, centered.
- Horizontal padding: 20 px (phone), 40 px (tablet, from 768), 80 px (desktop, from 1280).
- Breakpoints: 640, 768, 1024, 1280 (Tailwind defaults). Design phone, tablet and desktop separately; do not just shrink desktop.
- Spacing scale (Fibonacci), token `space-1…8`: 4, 8, 13, 21, 34, 55, 89, 144 px. Section vertical spacing: 89 px (phone/tablet) and 144 px (desktop) between major sections.
- Vertical rhythm (tokens): between major sections 89 / 144; section header block (eyebrow, h2, line) to its content 55; h2 to the paragraph under it 21; paragraph to button 34; card inner padding 21 (phone) / 34 (desktop); list rows 34 vertical; chip gaps 8; grid gaps 24 (Works) and 8 (Showcase); footer panel padding 55 / 89; footer to viewport bottom 21. Do not invent other values.
- Split layouts use about 61.8 / 38.2 (e.g. case-study content vs sticky panel).
- Image ratios: 1:1, 3:2, 4:3, 4:5, 16:10, 16:9 and 2:1 only (Showcase tiles use 4:5, 16:10 and 1:1 as listed in Showcase; Works cards 4:3; stack images 16:10; portrait 4:5).
- Radius tokens: `radius-card` 16 px, `radius-media` 24 px, `radius-pill` full. No sharp corners.
- No horizontal overflow from 320 to 1920 px; touch targets ≥ 44 px.
- Header and navigation: keep the approved v1 elements: INDRA. wordmark left, Home / Works / About centred, language switch (EN | ID) and Contact on the right (phone: see the mobile menu rule below). Colors, fonts and radius come from the v2 tokens. The header is the same header as the site already built (owner decision 26 Nov): the layout and the top-bar-to-pill behaviour below do not change. The header Contact button is a lime primary (small, 44 px, `bg-accent text-on-accent`, links to `/contact`) at the top and inside the pill; it stays lime on every page, including `/contact`. It is the one allowed exception to "one lime primary per screen" (a persistent navigation action); the page-level primary button rule still applies to the page content.
- Header scroll state (reference: Super 8 header, owner's video): **Top of page:** no capsule. The header is transparent and its content follows the page container (INDRA. aligned to the left content edge, language switch and the lime Contact button aligned to the right content edge, nav centred), so it lines up with the page. **After about 80 px of scroll:** it becomes a compact floating pill centred at the top: the same elements, now inside a narrower pill with a translucent `surface` background (about 0.72 alpha), static `backdrop-filter: blur(14px)`, a thin `line` border and a slight lift. Only `transform`, `opacity` and `clip-path` are animated; width is never animated. Build it with a full-width background pseudo-element whose `clip-path: inset(0 var(--pill-inset) round 999px)` narrows it, while the left group and right group move inward with `transform: translateX(...)` by the same inset (compute the inset with container query units or one CSS variable set on resize). The state is toggled by one passive, rAF-throttled scroll listener that adds a class, and reverts at the top. On phones the pill keeps the full width (blur background only, no narrowing).
- Mobile menu (owner decision 26 Nov, corrected 26 Nov evening; below 768 px): the header bar shows only INDRA. on the left and one 44 px hamburger button on the right (`aria-label="Open menu"`, `aria-expanded`, `aria-controls`). The Contact button and the language switch are NOT in the bar; they live inside the menu. Opening the menu shows a full-screen panel under the header (`ink` background, 100% opaque) holding: the three links Home / Works / About in large `font-display` 700 type (`text-3xl`, 55 px row spacing, current page in `accent-text` with `aria-current="page"`) with a 1 px `line` rule between rows, then 34 px below, one row with the lime "Contact" primary button (flex 1, 48 px tall, links to `/contact`) and the language switch (44 px, same component as desktop). The hamburger morphs to a close icon (two bars rotating with `transform`). Panel motion: `opacity` plus `clip-path: inset(0 0 100% 0)` to `inset(0)`, rows (and the Contact row) rise 24 px with a 55 ms stagger; reduced motion: opacity only. Behaviour: Esc closes it, tapping a link or Contact closes it and navigates, focus moves to the first link on open and returns to the button on close (focus is trapped inside the header and panel while open), the page behind is `inert` and does not scroll (`overflow: hidden` on `html` while open), and it closes automatically when the viewport grows to 768 px or more. From 768 px up the full nav, language switch and Contact are shown in the bar and there is no hamburger. The pill state does not narrow on phone, and the menu panel starts below the header bar. If `backdrop-filter` is unsupported, use an opaque `surface`.

## 05. Component Rules
### Project Card
- Background `surface`, 1 px `line` border, `radius-card`, 16:10 image, category pills (max 3), title (`font-display`).
- Hover (only inside `@media (hover: hover)`): `translateY(-4px) scale(1.015)` and a glow. The glow is a pseudo-element with a soft `box-shadow` using `accent` at low alpha (about 15%), and only its **opacity** transitions. Never transition `box-shadow` itself.
- Whole card clickable, keyboard focusable.

### Badges and Tags
- Category pills (max 3 per project, text only, neutral `line` border, `muted` text) appear on project cards and stack tabs. "Projects", "Case Studies" and "Explorations" appear only as filter labels on `/works` and as group headings on `/works`.
- Pill, `text-xs`. "Real project" badge: `accent-text` border and text. "Case study" badge: neutral `line` border, `muted` text.
- Tech/status pills: inline-flex, small dot (6 px) before the text: `accent` for tech pills, `success` for the \"available\" status.

### Buttons
- Primary (lime): `bg-accent text-on-accent`, pill, `font-sans` 600, 48 px height (44 px minimum for small), 24 px side padding. Hover: `translateY(-2px)`; the arrow icon moves 3 px up-right (`transform`). Exactly one primary button per screen in the page content (the header Contact button is the single exception): hero "Explore Works", footer "Start a conversation" (on pages without a hero primary the footer one is the single lime button on screen when it is visible), "Send message" on `/contact`. No magnetic effect in v2.0.
- Ghost: transparent, 1 px `line-strong` border, `text-fg`, hover `bg-surface-2`. Used for hero "Let's Collaborate!", "See All Work", "More About Me", "View full journey" and Case Study "View" chips.
- Disabled only while submitting.

### Hero (curtain)
- Reference: the owner's new layout file (`docs/reference/indra-layout.html`, 25 Nov). Port the look; do not copy its code (it uses `innerHTML`, a CDN font link, Lenis, hash routing).
- Structure: the hero is `position: sticky; top: 0`, height `calc(100svh - 70px)` (minimum 600 px), and stays pinned while the rest of the landing page (the "sheet": Showcase onward, background `ink`) scrolls up over it like a curtain. A 1 px `fg` line (85% alpha) closes the hero bottom edge. No rounded top corners on the sheet.
- Background: dark `ink`, soft lime glows (`accent` at about 16% alpha, radial, top-left, and about 8% at bottom-right) and a dotted grid (1 px dots every 30 px, `fg` at about 8% alpha) masked with a radial ellipse so it fades to the edges. Static, no pointer tracking.
- Content (centred horizontally and vertically): greeting badge, headline, two buttons. Nothing else (no location line; the location is in the footer).
  - Greeting badge: pill with 1 px `line` border, `surface` 85% fill, a round 34 px lime avatar with the initials "IN" (`on-accent`), then "Hi! I'm **Indra**, UI/UX Designer" (`muted`, name in `fg` 600).
  - Headline: "Designing with purpose, crafting clear experiences and usable interfaces" + a lime dot (round, 0.15em) instead of a full stop. `font-display` 800, `text-hero`, max width 16em, centred; the dot is `accent` (fill, decorative). Keep the plain sentence with a full stop in `aria-label`.
  - Buttons: "Explore Works" (lime primary, arrow, links to the Selected Works section anchor) and "Let's Collaborate!" (ghost, arrow, links to `/contact`).
- Intro animation (CSS only, on load): each headline word sits in an `overflow: hidden` mask and rises from `translateY(110%)` to 0 (950 ms, stagger 70 ms, starting at 150 ms); the dot pops from `scale(0)` at 1 s; badge and buttons fade and rise 18 px (900 ms, stagger 90 ms from 600 ms). Failsafe: everything is visible after 2.5 s even if animation fails. Reduced motion: no animation, everything visible.
- Scroll feedback (CSS scroll-driven, guarded): while the sheet covers the hero, the content moves down about 12% of the scrolled distance, scales to 0.95 and fades to about 30% opacity. `transform` and `opacity` only. Without support: static.
- Floating labelled cursors (decorative, `aria-hidden`): four small cursor icons with name tags: "Indra" (lime), "Wireframe" (white), "User flow" (white), "Prototype" (lime), at left 9% top 30%, right 8% top 24%, left 12% bottom 22%, right 10% bottom 27%. They drift slowly: every 4.2 to 6.2 s a new offset of up to ±3.5% of the hero width and ±26 px, with a 4.5 s ease `transform` transition. Hidden below 900 px, on touch devices and with reduced motion. Colors: lime tags use `accent` fill with `on-accent` text; white tags use `fg` fill with `ink` text.
- Mobile: same content stacked, `text-hero` scales down, cursors hidden, curtain still works.

### Selected Works (Sticky Stack, 4 cards)
- Style: stacked tabs **[LOCKED]**. Cards stick one below the other with a 64 px strip step (`--stack-strip: 64px`), so each covered card keeps a visible 64 px tab strip: round 36 px project icon (logo, or initials on the project color), project name in `font-display` (`clamp(24px, 2.6vw, 34px)`), and the categories on the right as plain text (no border, no background, `fg`, `clamp(14px, 1.3vw, 18px)`, 1–3 items). No numbering. Covered cards read as depth (reference: oaksun.studio Featured Work and the owner's final layout file): each covered level is slightly narrower (scale 0.97 per level, `transform` only, origin top center), its tab text and image are darkened by an overlay up to 0.3 (`opacity` of a pseudo-element only). The reference file also blurs covered cards with `filter`; do NOT copy that (only `transform`, `opacity`, `clip-path` are animated). On desktop with a fine pointer, hovering a card shows a small pill label "Open" that follows the cursor (`transform` only; not on touch, not with reduced motion). Below the strip sits the 16:10 image. The whole card links to the case study.
- Size (final, owner's layout file 26 Nov 17:20; the style above does not change): every card has the same size. Width = the page container content width (1120 px inside the 1280 container with 80 px gutters at 1440; the stack uses `max-width: calc(1120px + 2 * gutter)`, centred). Padding 21 (`--space-4`), gap 13, `radius-card` (16) for the card and `radius-field` (12) for the image. Tab strip (icon, title, categories) 43 px of content, step 64 px. Height is automatic: strip + 13 + a 16:10 image (about 773 px tall at 1440). Sticky `top` of card N = `80px + N * 64px`. Cards are separated by 34 px of scroll space (`margin-bottom`), not by overlap. Below 720 px it is a plain list (card `position: static`, strip + 16:10 image, 21 px gap).
- Below 720 px, reduced motion or no JS: plain vertical list, each card auto height (strip 64 + 16:10 image), 21 px gap. There is no fifth card. After the last card, outside the stack, a **"See All Work"** pill button (ghost, `font-sans` 600, 44 px minimum height, centred) links to `/works`; it is a normal element, never sticky and never covered, and the stack ends before it (reference: oaksun.studio).

### Showcase (scroll-linked wall)
- Reference: the owner's Zainal video and his approved Showcase preview (owner decision 26 Nov: "same as Zainal", overriding the mixed-ratio wall in the new layout file). It is a **pure showcase**: images only, nothing to click or hover. It is NOT a plain column-speed parallax; it is scroll-linked: a zoom-out scale plus vertical offsets between columns, both driven by one progress value.
- Not interactive: tiles are not links, have no hover state, no name pill, no cursor change, no focus stop; the whole wall is `aria-hidden="true"` and `pointer-events: none`. Images use `alt=""`. (The same projects are reachable from Selected Works.)
- Layout: exactly 9 images in 3 columns of 3, directly below the hero, first block of the sheet, full viewport width, inside an `overflow: hidden` frame. Grid columns `1fr 1.8fr 1fr` (middle column wider), 13 px gaps, `radius-card`, uniform rectangles: every row has the same height; middle column tiles 16:10, outer column tiles 8:9 (a row lines up as one band). No mixed heights. `object-fit: cover`.
- Progress `p` (0 to 1): `p = clamp((vh - rect.top) / rect.height, 0, 1)` where `rect` is the section. `p = 0` when the section top enters the bottom of the viewport; `p = 1` when the section bottom reaches the bottom of the viewport.
- Zoom-out: the whole wall scales from `1.35` at `p = 0` to `1` at `p = 1` (`transform: scale`, origin centre). At the start the middle column is dominant and the outer columns are cropped by the viewport edge; at the end all three columns sit fully in view. Scrolling back up reverses it. Linear in `p`.
- Column offsets: the middle column starts `-55 px` and the outer columns start `+89 px` on the Y axis and all three move to `0` at `p = 1` (`translateY`), so the gaps start misaligned and line up at the bottom of the section. Values in CSS variables so they tune in one place.
- Only `transform` is animated. One handler in `scroll-loop.js`, one read per frame.
- Responsive: desktop and tablet (from 768 px) get the full effect. Phone (< 768 px, owner decision 26 Nov, final): the wall becomes **a single vertical column of three photos** (screenshot of Zainal's mobile page; the owner's layout file shows it): the first tile of each column (slots 01, 04, 07), one per row, full width inside 13 px side padding, 13 px gaps, each 16:10 with `radius-card`, static (no scale, no offsets), not interactive; slots 02, 03, 05, 06, 08, 09 are not rendered on phone. Reduced motion on larger screens: final state, no animation. No horizontal overflow at any width (the scaled wall is clipped by the frame).
- Placeholders: always exactly 9 tiles. Slot N uses `src/assets/images/wall/wall-0N.(jpg|jpeg|png|webp)` when present (column 1 = 01 to 03, column 2 = 04 to 06, column 3 = 07 to 09, top to bottom), otherwise a neutral dummy (soft `surface` to `surface-2` gradient, angle varies per slot, no text, no icon).

### Works Index (`/works`, with filter pills)
- Owner decision 26 Nov: the Works page keeps its current size and rules; only fonts and colour tokens change. Do not restyle it from the new layout file. Reference: the owner's Super 8 style Works page (filter pills under the title). Page header: large title "Selected work" in `font-display` (the word "work" in `accent-text`). Under it a thin `line` rule, then one row: the filter pills on the left and a short description aligned right on desktop (the description text comes from `site.js`; omitted if absent; wraps under the pills on phone).
- Filter pills (short labels): **All**, **Projects**, **Case Studies**, **Explorations**. "All" is selected by default. Pill style: `font-sans` small, `radius-full`, 1 px `line-strong` border, `muted` text; selected pill = `fg` background with `ink` text (not lime; unchanged from the current build). A pill whose category has no entries is not rendered. Pills are real `<button>` elements in a group with `aria-pressed`; keyboard operable; visible focus ring. The filter works with vanilla JS by toggling the `hidden` attribute on cards (no page reload, no layout animation); with JS off, all cards show. The count of visible cards is announced in a polite live region.
- Grid: two columns from 768 px (one column below), gap 13 px (unchanged from the current build). One flat grid, no group headings. Each card: image 4:3 with `radius-media`, and one `surface` pill overlaid at the bottom-left of the image holding the project name, a small dot, and its 1 to 2 category words (for example "KRIS · UI/UX"). No separate title below the image. The whole card is one link with an accessible name (project name and type).
- Categories come from `type` (`project`, `case-study`, `exploration`), not from the free-text `categories`, which only fill the overlay pill.
- Same project data as the landing Selected Works; no sticky stacking; cards use the normal reveal motion. Hover: the image scales to 1.03 inside its frame (transform only); touch has no hover dependence.

### Case Study (`/works/<slug>`)
- Source: the owner's detail template inside his new layout file `docs/reference/indra-layout.html` (26 Nov). It replaces the earlier split-screen idea; there is no sticky chapter panel. Every block below always renders (see Empty-data rule below); missing data shows neutral placeholders and nothing is invented.
- Top row: "← All work" link (muted, to `/works`) left, "NN / NN" project counter right.
- Header: two columns from 1024 px (about 61.8 / 38.2), one column below. Left: the project name as the page `h1` (`font-display` 800, `clamp(2.5rem, 6.4vw, 5rem)`) with a final `accent-text` dot, tag chips (UI/UX, Web Design, project type), and the short `summary` (muted, about 30 characters wide measure 60 to 75 for long text). Right: a definition list with 1 px `line` rules: (YEAR), (TIMELINE), (SERVICES), (LIVE: "Visit site" link in `accent-text`, only when `liveUrl` exists). Labels muted small caps; values `fg` 500.
- Hero image: 16:9, `radius-media`, centred, directly under the header; scroll-linked unwrap (`clip-path` + scale, guarded) like the portrait.
- Brand boxes (optional): two boxes side by side (one column on phone), `radius-media`, `surface`, 280 px minimum height. Box 1 "Logo construction" (only if the project has a logo image or SVG). Box 2 "Design system": 4 colour swatches with hex values and up to 2 font samples (only if `brand` data exists). Hidden entirely when there is no data.
- Empty-data rule (27 Nov, replaces any earlier "blocks without data are not rendered"): every block above always renders so the page keeps the final structure. Missing images = dummy gradient tile at the block's ratio (hero 16:9, result 2:1) with no text or icon; missing text = 2 to 3 skeleton bars (`surface-2`, `radius-field`); missing meta values and metrics = "—"; brand boxes render as empty `surface` boxes with only their small caption labels; the "Visit site" link shows only when `liveUrl` exists. Never invent text.
- Challenges and Solutions: two rows, each a two-column row (label "Challenges." / "Solutions." in `muted` with an `accent-text` full stop, then a key sentence in `font-display` 600 `clamp(1.5rem, 3vw, 2rem)` and a muted paragraph of three to four sentences; reading width 60 to 75 characters). 1 px `line` rules between rows, spacing 89 / 144.
- Result image (optional): 2:1, `radius-media`.
- Results: same row pattern ("Results."), then up to three metric boxes (`surface`, `radius-card`, big number in `font-display`, small label). The third box may be lime (`bg-accent`, `on-accent`) as the single highlight. Metric boxes render only for real, measured numbers supplied by the owner.
- More works: heading "More works" and a ghost "See all" button; two cards (the next two projects, cyclic) using the Works card style (4:3 image, name and category below or overlaid); each links to its page.
- Footer: the site footer panel (CTA included).
- Motion: normal reveal (fade and 24 px rise, 2.5 s failsafe) for blocks, hero image unwrap, card image hover scale 1.03. Reduced motion: opacity only.
- Phone and tablet: single column, the definition list moves under the summary, brand boxes stack, metric boxes stack, no horizontal scroll.

### About Me (landing)
- Phone order (final layout file): eyebrow, portrait (21→34 px gap below), heading, paragraph, "More About Me" button, skill chips. Desktop: portrait left, text right, gap 34 / 55 / 89 by breakpoint (20 / 40 / 80 gutters).
- Spacing variables (final layout file): `--space-1..8` = 4, 8, 13, 21, 34, 55, 89, 144; gutters `--gx` 20 / 40 / 80. Inner pages (Works, About, Contact, case study) start 144 px below the top (178 at 1280 px and up); landing sections 89 / 144.
- Reference: the owner's new layout (25 Nov). Two columns on desktop: left a portrait tile (4:5, radius 32, max 420 px wide), right the content; one column on phone (portrait first, max 340 px). A missing portrait is a `surface` tile with the initials "IN" in `muted`, never a broken image.
- Right column: eyebrow "About Me" with the three-dot lime mark, h2 "Who is **Indra**?" ("Indra" in `accent-text`), the paragraph (20 px `muted`, always fully visible), a "More About Me" ghost button, then the six skill chips (`surface`, 1 px `line`, `muted`, 14 px). No stats row (removed: the numbers were never confirmed).
- Paragraph text (from the owner's layout; the owner confirms it is his own text): "I'm a UI/UX designer and Informatics Engineering Education graduate from Universitas Negeri Yogyakarta, based in Bogor. I turn research and stakeholder feedback into clear wireframes, interactive prototypes, and polished interfaces for government services, university systems, and community products." It lives in `site.js`, never in the component.
- "More About Me" button hover: a lime fill grows from the arrow circle to cover the pill (a `transform: scaleX` or `clip-path` on a pseudo-element, never `width`), text turns `on-accent`, border `accent-text`. Focus shows the same state.
- Portrait reveal (CSS scroll-driven, guarded): `clip-path` from `inset(7% 7% round 44px)` with `scale(.93)` to `inset(0 round 28px)` over the element's entry to 38% cover.

### My Growth & Career Journey (row list)
- Reference: the owner's new layout and the earlier Journey image (25 Nov). Replaces the v1 card timeline and the lime progress line (removed).
- Header (stacked above the list, not two columns): h2 "My Growth & **Career Journey**" ("Career Journey" in `accent-text`), then one muted line: "Five chapters across design, IT, and study." (factual: five entries). The old sentence "Hover a row to see what I did" is not used.
- List: a 1 px `line` hairline at the top, then rows each ending in a 1 px `line` hairline. Row grid on desktop: `200px | 1fr | minmax(0, 260px) | 44px`, gap 21: date range (`muted`, tabular numbers) | role (`font-display` 700, `fg`, up to 26 px) | organisation (`muted`) | arrow circle. Row vertical padding 34.
- Optional `summary`: if an entry has a `summary` string in `experience.js`, it shows as a muted second line under the role (always visible, never revealed by animating height). Entries without a summary show no second line. Do not write summaries; the owner supplies them.
- Hover and focus: a `surface` background (pseudo-element, inset -8 px, `radius-card`, `opacity` transition) appears; the role turns `accent-text`; the organisation turns `fg`; when the row is a link the arrow circle (44 px, 1 px `line-strong`) fills `accent` with `on-accent` and rotates 45 degrees (`transform`). No padding or height changes, no pointer-following glow.
- Links: on the landing page every row links to `/about`. On `/about` rows are plain unless the entry has a `url` (then the row links to it). A plain row has no arrow circle but keeps the hover background and lime role.
- Reveal: rows fade and rise 22 px, staggered 70 ms by index (existing reveal motion). Reduced motion: visible.
- 5 entries on the landing page followed by a "View full journey" ghost button to `/about`; `/about` renders the same component with all entries. Data from `src/data/experience.js` (`period`, `role`, `org`, optional `url`, optional `summary`). Phone: date above role, arrow circle stays at the right, organisation under the role.

### Work Process (About page)
- Reference: the owner's v1 "My Work Process" section. Centred: eyebrow "My Work Process" with the three-dot mark, heading "The Way I Design Experiences" (`font-display`, the words "Design Experiences" in `accent-text`), then a two-column grid of four cards (one column on phone), gap on the Fibonacci scale.
- Card: `surface` background, 1 px `line` border, `radius-card`. Top row: a dashed-outline pill with the number ("01." to "04.", `accent-text`, small) followed by a dashed `accent-text` line that fills the rest of the row. Below: the step title in `font-display` and one `muted` sentence. A faint copy of the card edge peeks out behind each side (decorative, `aria-hidden`, no motion). Cards use the normal reveal motion.
- Copy (from v1, use verbatim): 01. Research & Analyze: "Understanding users, business goals, and product requirements before any pixel is drawn." 02. Plan & Structure: "Mapping user flows and information structure so the experience feels clear and logical." 03. Design & Prototype: "Turning ideas into wireframes, polished interfaces, and clickable prototypes." 04. Refine & Deliver: "Improving the design with feedback, then handing over clean files and design systems." Data lives in `site.js` (`process` array of `{ title, text }`), never in the component.

### Contact Page (`/contact`)
- Reference: the owner's contact image (25 Nov). The old global pre-footer form is removed. Contact lives on its own route; every "contact" button links to `/contact`.
- Layout: two columns from 1024 px (form about 61.8 %, "Stay connected" card about 38.2 %), one column below (form first, card after). Content width follows the page container. Top spacing 89 / 144 under the header.
- Left: eyebrow, then heading "Let's talk about your next project." in `font-display`; the words "next project." in `accent-text` (the one highlight phrase). No sub-copy that was not provided.
- Form fields (labels sit above, never placeholder only): "Your name *" (text), "Email *" (email), "I'm interested in" (select), "Your message *" (textarea, placeholder "Tell me about your project, timeline, and goals"). Field: `surface` background, 1 px `line-strong` border, `radius-card` minus 4, `text-base` (16 px minimum), focus ring 2 px `accent-text`. Required fields are marked with `*` and `aria-required`. The select shows "UI/UX Design" by default. Options (from the owner's layout): UI/UX Design, Web Design, Mobile App, Something else.
- Submit: primary lime button "Send message" (the one lime primary on this page), full width on phone, auto width on desktop. States: sending ("Sending…", button disabled), success (short confirmation, fields reset, focus moves to the message), error (inline text with icon, retry, and a LinkedIn fallback link). Honeypot field is visually hidden.
- Right card "Stay connected": the one allowed large lime block. `bg-accent`, `text-on-accent`, `radius-media`, padding 34. Title "Stay connected", then link rows (label left, small arrow right, 1 px divider using `on-accent` at 20% alpha): Dribbble, LinkedIn, Instagram. A Behance row appears only if the owner provides a URL in `site.js` socials. Links open in a new tab with `rel="noopener noreferrer"`. Card text is `on-accent` only (15.4:1).
- Footer on this page: no CTA block (it would repeat the page); only the footer row.

### Footer (bounded panel)
- Reference: the owner's new footer (25 Nov) and his screenshot of the built panel (26 Nov). Owner decision 26 Nov evening: no lime line, no green glow and no status text; the footer is separated from the page only by a plain stroke and a soft shadow.
- Placement: 89 / 144 of space above; the footer sits in the page container (max 1280, side padding as the page) and ends with a 21 px bottom margin so it never touches the viewport edge.
- Panel: one rounded box, `surface` background, 1 px `line` stroke, `radius-media`, `overflow: hidden`, with a soft shadow that falls upward (`box-shadow: 0 -24px 48px -28px` black at about 70% alpha), so it reads as a footer section. Everything below lives inside it. It has two zones: the top block (stage) and the bottom bar (a band slightly darker than the stage: `ink` mixed 55% over `surface`).
- Stage (every page except `/contact`), centred, vertical padding 89 on desktop and 55 on phone. Behind the content: a faint neutral dotted grid (same dots as the hero, masked to an ellipse so it fades out at the edges). No lime glow. Content:
  - heading in `font-display` 800, `clamp(2.75rem, 7vw, 5.25rem)`, tight tracking: "Got a project?" (`fg`), line break, "Let's talk." (`accent-text`, the one highlight phrase);
  - lime pill button "Start a conversation" (arrow, links to `/contact`), 21 px below a short 34 px gap.
- Bottom bar inside the panel (padding 21 / 34, 1 px `line` rule above it): left "© 2026 Indra · Bogor, Indonesia" (`muted`; the year comes from a build-time constant); right the links Works, About, Contact (`muted`, hover `fg`, 44 px target, `aria-current="page"` shown in `fg`; an underline in `accent-text` grows from the left on hover, `transform: scaleX`), then a round 44 px "back to top" button with an SVG arrow (`aria-label="Back to top"`; smooth scroll unless reduced motion; hover: lime fill, `translateY(-3px)`). On phone the bar stacks: copyright, links (wrap), button; every target 44 px.
- On `/contact`: the stage is omitted; the panel shows only the bottom bar.
- Motion (the only footer motion): the heading scales from 0.86 to 1 and fades from 20% to 100% as it enters (CSS scroll-driven, `animation-range: entry 10% entry 100%`, guarded), plus the link underline and the button hover.
- No social links, no email, no CV in the footer; socials live on `/contact` in "Stay connected".

### Language Switch
- Owner decision 26 Nov evening, final look from the layout file: the header switch toggles the site language, not the theme. One pill button, 44 px tall, 16 px side padding, 1 px `line-strong` border (hover: `accent` border), `radius-full`, showing "EN / ID" in `font-sans` 600 14 px; the active language is `fg` at full opacity, the other `muted` at 55%. It is a link pair, not a JS toggle: "EN" and "ID" are two `<a>` inside the pill, each to the same page in the other language (`/about` and `/id/about`), `lang` and `hreflang` set, `aria-current="true"` on the active one, group label "Language". Desktop: in the header right group before the lime Contact. Phone: inside the mobile menu, on the same row as the Contact button (Contact on the left, switch on the right). The theme follows the device only. English is the default language at `/`, Indonesian under `/id/`. See ARCHITECTURE.md "Language (i18n)" and `docs/reference/id-strings.json` (owner-approved Indonesian UI and content strings).

## 06. Interaction & Motion
- Only `transform`, `opacity`, `clip-path` are animated. Not `box-shadow`, `filter`, `width`, `height`, `top`, `left`.
- Tokens: easing `cubic-bezier(.22, 1, .36, 1)`; durations 500 / 800 / 1000 ms; hover transitions 300–500 ms; stagger 80 ms; reveal distance 24 px (16 px phone).
- Four motion types, played once per visit:
  1. **Heading wipe:** headline revealed top to bottom (`clip-path`).
  2. **Reveal:** fade plus rise.
  3. **Media:** image enters dimmed (overlay about 0.62–0.75) and brightens as it enters view; no zoom, no exit dim.
  4. **Read focus:** long text in case studies is bright with a soft fade at the viewport edges.
- Scroll-driven set (owner's new layout and 2026 practice). All are CSS `animation-timeline: view()` / `scroll()`, written inside `@supports (animation-timeline: view())` so unsupported browsers (Chrome/Edge below 115, Firefox below 159, Safari below 26) show the final state with no animation. Only `transform`, `opacity`, `clip-path`: hero curtain and hero content fade; portrait unwrap; footer heading grow. Rows and cards use the normal reveal. Chosen by the owner and NOT used: word-by-word text reveal, skills marquee, scroll progress bar, hiding header. The Showcase wall uses one JS handler (it needs the combined zoom and drift).
- The four motion types above are not used on the header or form fields. The header has only its own scroll state (Section 04). The footer has only what "Footer" lists.
- Not allowed: smooth-scroll libraries (Lenis and similar), scroll hijacking, a header that hides on scroll, a scroll progress bar, pointer-following glows, animating `height`, `width`, `padding` or `grid-template-rows`, text scramble.
- Failsafe: all content visible after 2.5 s if JS or the observer fails.
- Reduced motion: disable transforms, parallax, sticky-stack scaling and spotlight; use opacity only.

## 07. States
- **Loading:** skeleton using `surface` and a slow opacity pulse (no shimmer transform). Form shows "Sending…".
- **Empty:** a Works group with no projects is not rendered.
- **Error:** inline message in `fg` with an icon and text (never color alone); form error offers retry and a LinkedIn fallback link.
- **Success:** form shows a short confirmation; fields reset.
- **Image fail:** show a `surface` block with the project initials. No broken-image icons.

## 08. Responsive Design
- **Phone (< 768):** single column; hamburger menu; Selected Works as vertical list; Showcase is a vertical column of three photos; case study blocks stack.
- **Tablet (768–1279):** two-column grids; full header nav; padding 40 px.
- **Desktop (≥ 1280):** full layouts, content max 1280 px, padding 80 px.
- Verify at 320, 390, 768, 1024, 1366, 1440, 1920 and browser zoom 90–150%.

## 09. Accessibility
- Contrast ≥ 4.5:1 for text in both themes (Section 02); non-text UI ≥ 3:1.
- Focus: visible 2 px ring using `accent-text` (lime in dark, #4A6600 in light), 2 px offset, on every interactive element. Use `outline: 2px solid transparent` as the base so the ring stays visible in forced-colors mode.
- Semantic HTML, one `h1` per page, skip-to-content link, Esc closes the mobile menu.
- Never convey meaning by color alone (badges also carry text).
- Sticky Stack is usable without a mouse; the mobile menu traps focus while open.

## 10. Do Not
- No literal colors, spacing, radius or shadow values in components.
- No fonts other than the two in Section 03 (Bricolage Grotesque, Instrument Sans).
- No `mix-blend-mode` on scrolling or full-screen elements.
- No new effects, components or colors that are not in this file; propose them first.
