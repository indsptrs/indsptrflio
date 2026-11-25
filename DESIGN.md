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
Colors are CSS variables that change with `data-theme` on `<html>` (`dark` | `light`), then mapped into Tailwind v4 with `@theme inline`. Never use literal hex codes inside components.

Token names (utility examples): `ink` → `bg-ink`, `surface` → `bg-surface`, `surface-2` → `bg-surface-2`, `line` → `border-line`, `line-strong` → `border-line-strong`, `fg` → `text-fg`, `muted` → `text-muted`, `accent` → `bg-accent` (fill only), `accent-text` → `text-accent-text` (lime used as text, borders, lines and rings), `on-accent` → `text-on-accent`, `success` → status dot.

```css
:root, [data-theme="dark"] {
  --ink: #0A0A0C;          /* page background */
  --surface: #131318;      /* cards, nav pill, inputs */
  --surface-2: #1C1C23;    /* hover, avatar, secondary boxes */
  --line: #2A2A33;         /* card and divider lines */
  --line-strong: #3A3A45;  /* ghost button, input border */
  --fg: #F5F5F7;           /* primary text */
  --muted: #A8A8B3;        /* secondary text (never lighter-contrast than this) */
  --accent: #C6F432;       /* lime fill: primary button, timeline lines */
  --accent-text: #C6F432;  /* lime as text, focus ring, highlight phrase */
  --on-accent: #0A0A0C;    /* text on lime */
  --success: #34D399;      /* "available" status dot */
  --grain-opacity: 0.05;
  color-scheme: dark;
}
[data-theme="light"] {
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
}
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
The theme follows the device (`prefers-color-scheme`) by default; the header toggle overrides and is saved in `localStorage`. The light values for `line-strong` and `success` are not in the owner's table; they are marked as assumptions and can be changed in this block only.

Lime rules (owner):
- Lime is only for action and highlight: one primary button per screen, one phrase per headline (the highlighted words), timeline lines, focus rings.
- Never use lime as a large background area. Exception: a purposeful block such as the "Stay connected" card on `/contact`.
- Lime as **fill** (`bg-accent`) always carries `text-on-accent`. Lime as **text or line** uses `text-accent-text` / `border-accent-text`. Never put `#C6F432` on a light surface as text, border or ring.
- Secondary text is `muted` (#A8A8B3 in dark) and is never made fainter with opacity or a darker value.
- Primary button: `bg-accent text-on-accent`. Ghost button: transparent, 1 px `line-strong` border, `fg` text, hover `bg-surface-2`.
- Status dot "available": `success`.
- Measured contrast (WCAG). Dark: fg/ink 18.2, fg/surface 17.0, muted/ink 8.4, muted/surface 7.9, muted/surface-2 7.2, accent/ink 15.4, accent/surface 14.5, accent/surface-2 13.2, on-accent/accent 15.4, success/ink 10.3. Light: fg/ink 16.4, fg/surface 17.8, muted/ink 7.3, muted/surface 7.9, muted/surface-2 6.7, accent-text/ink 6.1, accent-text/surface 6.6, accent-text/surface-2 5.6, on-accent/accent 15.4. All text pairs ≥ 4.5.
- Known gap (owner palette): `line-strong` on `ink` is 1.8:1 in dark, below the 3:1 that WCAG 1.4.11 asks for on input borders. Every field therefore also has a visible label above it (never placeholder only), a `surface` fill, and a 2 px `accent-text` focus ring (≥ 3:1) so the field is identifiable. Revisit if the owner wants a stronger border.
- Any new color must be added here with its contrast checked in both themes.

## 03. Typography
Three font families only. Self-hosted `.woff2` in `public/fonts/`, `@font-face` with `font-display: swap`. No Google Fonts in production. Preload only two files (Satoshi and Inter regular weights used above the fold).

| Token | Family | Usage | Weights |
|---|---|---|---|
| `font-display` | "Mona Sans Expanded", system fallback | Hero headline and large page titles only | 700, 800 |
| `font-heading` | "Satoshi" | Section titles, project card titles, buttons | 500, 700 |
| `font-sans` | "Inter" | Body, UI, metadata, tags, navigation | 400, 500 |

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
| `text-3xl` | clamp(2.5rem, 1.6rem + 4vw, 4.5rem) (page titles) |
| `text-hero` | clamp(2.5rem, 1rem + 4.5vw, 4.5rem) (hero only; 72px at 1440) |

- Headings: `text-wrap: balance`, tight tracking on display. Body measure 60–75 characters (case-study text).
- One highlight rule: one phrase per headline uses `accent-text`; one H2 weight site-wide.

## 04. Layout & Spacing
- Canvas 1440 px; content container max 1280 px, centered.
- Horizontal padding: 20 px (phone), 40 px (tablet, from 768), 80 px (desktop, from 1280).
- Breakpoints: 640, 768, 1024, 1280 (Tailwind defaults). Design phone, tablet and desktop separately; do not just shrink desktop.
- Spacing scale (Fibonacci), token `space-1…8`: 4, 8, 13, 21, 34, 55, 89, 144 px. Section vertical spacing: 89 px (phone/tablet) and 144 px (desktop) between major sections.
- Split layouts use about 61.8 / 38.2 (e.g. case-study content vs sticky panel).
- Image ratios: 1:1, 3:2, 16:10 only (Showcase tiles use 16:10 in the middle column and 8:9 in the outer columns). Project cards use 16:10.
- Radius tokens: `radius-card` 16 px, `radius-media` 24 px, `radius-pill` full. No sharp corners.
- No horizontal overflow from 320 to 1920 px; touch targets ≥ 44 px.
- Header and navigation: keep the approved v1 elements: INDRA. wordmark left, Home / Works / About centred, theme toggle and Contact on the right (phone: INDRA. and a menu button). Colors, fonts and radius come from the v2 tokens. The header Contact button is a ghost button (never lime) so each screen keeps one lime primary button.
- Header scroll state (reference: Super 8 header, owner's video): **Top of page:** no capsule. The header is transparent and its content follows the page container (INDRA. aligned to the left content edge, theme toggle and the Contact ghost button aligned to the right content edge, nav centred), so it lines up with the page. **After about 80 px of scroll:** it becomes a compact floating pill centred at the top: the same elements, now inside a narrower pill with a translucent `surface` background (about 0.72 alpha), static `backdrop-filter: blur(14px)`, a thin `line` border and a slight lift. Only `transform`, `opacity` and `clip-path` are animated; width is never animated. Build it with a full-width background pseudo-element whose `clip-path: inset(0 var(--pill-inset) round 999px)` narrows it, while the left group and right group move inward with `transform: translateX(...)` by the same inset (compute the inset with container query units or one CSS variable set on resize). The state is toggled by one passive, rAF-throttled scroll listener that adds a class, and reverts at the top. On phones the pill keeps the full width (blur background only, no narrowing). With reduced motion the state changes without animation. If `backdrop-filter` is unsupported, use an opaque `surface`.

## 05. Component Rules
### Project Card
- Background `surface`, 1 px `line` border, `radius-card`, 16:10 image, category pills (max 3), title (`font-heading`).
- Hover (only inside `@media (hover: hover)`): `translateY(-4px) scale(1.015)` and a glow. The glow is a pseudo-element with a soft `box-shadow` using `accent` at low alpha (about 15%), and only its **opacity** transitions. Never transition `box-shadow` itself.
- Whole card clickable, keyboard focusable.

### Badges and Tags
- Category pills (max 3 per project, text only, neutral `line` border, `muted` text) appear on project cards and stack tabs. "Projects", "Case Studies" and "Explorations" appear only as filter labels on `/works` and as group headings on `/works`.
- Pill, `text-xs`. "Real project" badge: `accent-text` border and text. "Case study" badge: neutral `line` border, `muted` text.
- Tech/status pills: inline-flex, small dot (6 px) before the text: `accent` for tech pills, `success` for the \"available\" status.

### Buttons
- Primary (lime): `bg-accent text-on-accent`, pill, `font-heading`, 44 px minimum height. Hover: `translateY(-2px)`. Exactly one primary button per screen: hero "Explore Works", footer "Start a conversation" (on pages without a hero primary the footer one is the single lime button on screen when it is visible), "Send message" on `/contact`. No magnetic effect in v2.0.
- Ghost: transparent, 1 px `line-strong` border, `text-fg`, hover `bg-surface-2`. Used for header Contact, hero "Let's Collaborate!", "See All Work", "More About Me", "View full journey" and Case Study "View" chips.
- Disabled only while submitting.

### Hero (Spotlight)
- Layout: **centred** (reference: the owner's v1 hero and the Zainal hero). Order: greeting line "Hi! I'm Indra, UI/UX Designer" (small, `muted`, name in `fg`), then the headline "Designing with purpose, crafting clear experiences and usable interfaces." (three lines at 1024 px and wider, `font-display` Bold 700 (never ExtraBold), `text-hero`, line-height 1.05, tracking -0.03em, final full stop in `accent-text`; no forced no-wrap and no extra breakpoint: at 72 px the longest line is about 920 px and fits the 1120 px container), then two buttons and the location line. Buttons: "Explore Works" (primary lime, arrow icon, scrolls to Selected Works) and "Let's Collaborate!" (ghost, arrow icon, links to `/contact`). LinkedIn is not a hero button; it stays in the footer. There is no separate sub-copy. Everything is centred horizontally and the block is centred vertically in the first screen (`min-h-svh` minus the header). 
- Radial glow of `accent` (about 12% alpha; lime must stay a quiet highlight) follows the pointer behind the headline. Pointer: fine only, never on touch or reduced motion. Hero is complete without it.

### Selected Works (Sticky Stack, 4 cards)
- Style: stacked tabs **[LOCKED]**. Cards stick with a 64 px offset so each covered card keeps a visible 64 px tab strip: round 36 px project icon (logo, or initials on the project color), short title (`font-heading`), and 1–3 category pills on the right. No numbering. Covered cards shrink slightly so the stack reads as depth (scale 0.96 per level, `transform` only, origin top center) and an overlay darkens them up to 0.3 (reference: oaksun.studio Featured Work). On desktop with a fine pointer, hovering a card shows a small pill label "Open" that follows the cursor (`transform` only; not on touch, not with reduced motion). Below the strip sits the 16:10 image. The whole card links to the case study.
- Below 720 px, reduced motion or no JS: plain vertical list. There is no fifth card. After the last card, outside the stack, a **"See All Work"** pill button (ghost, `font-heading`, 44 px minimum height, centred) links to `/works`; it is a normal element, never sticky and never covered, and the stack ends before it (reference: oaksun.studio).

### Showcase (scroll-linked wall)
- Name in code and docs: **Showcase** (scroll-linked wall). Reference: the owner's Zainal video. It is NOT a plain column-speed parallax; it is scroll-linked: a zoom-out scale plus vertical offsets between columns, both driven by one progress value.
- Layout: exactly 9 images in 3 columns of 3, directly below the hero, full width. Grid columns `1fr 1.8fr 1fr` (middle column wider), 13 px gaps, `radius-card`, uniform rectangles: every row has the same height; middle column tiles 16:10, outer column tiles 8:9 (so a row lines up as one band). No mixed heights. The wall sits in an `overflow: hidden` frame the width of the viewport.
- Progress `p` (0 to 1): `p = clamp((vh - rect.top) / rect.height, 0, 1)` where `rect` is the section. `p = 0` when the section top enters the bottom of the viewport; `p = 1` when the section bottom reaches the bottom of the viewport.
- Zoom-out: the whole wall scales from `1.35` at `p = 0` to `1` at `p = 1` (`transform: scale`, origin centre). At the start the middle column is dominant and the outer columns are cropped by the viewport edge; at the end all three columns sit fully in view. Scrolling back up reverses it (zoom-in). Linear in `p` with light smoothing only.
- Column offsets: the middle column starts `-55 px` and the outer columns start `+89 px` on the Y axis and all three move to `0` at `p = 1` (`translateY`), so the gaps between cards start misaligned and line up neatly at the bottom of the section. Values scale with a CSS variable so they can be tuned in one place.
- Only `transform` is animated. One handler in `scroll-loop.js`, read once per frame. Phone (< 768 px) and reduced motion: no animation, wall rendered in its final state (`scale 1`, all offsets `0`), columns collapse to 2 or 3 narrow columns without bleed.
- **Placeholders:** the wall always renders exactly 9 tiles. Slot N uses `src/assets/images/wall/wall-0N.(jpg|jpeg|png|webp)` when that file exists, otherwise a neutral dummy tile (a soft `surface` gradient, no text, no initials, no icon, `aria-hidden`). Replacing a dummy means dropping the file with the right name; no code change.

### Works Index (`/works`, with filter pills)
- Reference: the owner's Super 8 style Works page (filter pills under the title). Page header: large title "Selected Work" in `font-display` (last word "Work" in `accent-text`). Under it a thin `line` rule, then one row: the filter pills on the left and a short description aligned right on desktop (the description text comes from `site.js`; omitted if absent; wraps under the pills on phone).
- Filter pills (short labels): **All**, **Projects**, **Case Studies**, **Explorations**. "All" is selected by default. Pill style: `font-body` small, `radius-full`, 1 px `line-strong` border, `muted` text; selected pill = `fg` background with `ink` text (not lime). A pill whose category has no entries is not rendered. Pills are real `<button>` elements in a group with `aria-pressed`; keyboard operable; visible focus ring. The filter works with vanilla JS by toggling the `hidden` attribute on cards (no page reload, no layout animation); with JS off, all cards show. The count of visible cards is announced in a polite live region.
- Grid: two columns from 768 px (one column below), gap 13 px. One flat grid, no group headings. Each card: image 4:3 with `radius-media`, and one `surface` pill overlaid at the bottom-left of the image holding the project name, a small dot, and its 1 to 2 category words (for example "KRIS · UI/UX"). No separate title below the image. The whole card is one link with an accessible name (project name and type).
- Categories come from `type` (`project`, `case-study`, `exploration`), not from the free-text `categories`, which only fill the overlay pill.
- Same project data as the landing Selected Works; no sticky stacking; cards use the normal reveal motion. Hover: image scales to 1.03 inside its frame (transform only); touch has no hover dependence.

### Case Study (split-screen)
- Left panel sticky: project name, meta (role, duration, tools, platform, live link), chapter list with active marker. Right: narrative and images. Phone/tablet: horizontal chapter bar stuck at top; meta becomes a compact block.

### About Preview (landing)
- Reference: the owner's v1 About section. Two columns on desktop: left a rounded portrait (`radius-media`, 4:5), right the eyebrow "About Me" with the three-dot mark, heading "Who is Indra?" ("Indra" in `accent-text`), the v1 paragraph, a "More About Me" ghost pill button with a round arrow icon (to `/about`), then skill pills (UX Research, Wireframing, UI Design, Prototyping, Design Systems, Responsive Design) and a stats row (digital projects, internships, years of experience) with a dot separator. One column on phone (portrait first). A missing portrait is a neutral `surface` tile with initials, never a broken-image icon. Stats numbers come only from `site.js` and must be true.

### Journey (row list)
- Reference: the owner's new Journey image (25 Nov). Replaces the v1 card timeline. Two columns on desktop: left, eyebrow "Experience" with the three-dot mark, heading "My Career Journey" (the word "Journey" in `accent-text`) and a short description (sticky while the list scrolls); right, a list of rows. One column on phone (heading first).
- Row: `date range` (muted, fixed-width column) | role (bold, `fg`, `font-heading`) | organisation (`muted`) | small arrow icon at the far right. Rows are separated by a 1 px `line` hairline (one at the top of the list and one under each row). Row padding on the Fibonacci scale (21 px vertical).
- Hover and focus (inside `@media (hover: hover)` for hover; focus always): the row gets a `surface-2` background with `radius-card`, the role turns `accent-text` and the arrow turns `accent-text` and moves 4 px up-right (`transform` only). Only the background colour, text colour and transform change; no layout shift (the hover background is a pseudo-element that extends past the row with negative inset, so text does not move).
- Rows are links only if the entry has a `url` in `experience.js`; an entry without a URL is a plain row with no arrow and no hover change. Do not invent URLs.
- The lime progress line (timeline line) from the old design is kept as one thin vertical `accent-text` line at the left edge of the list that fills as the section scrolls (`transform: scaleY`, one rAF handler; reduced motion shows it filled). This is the "timeline lines" use of lime. If the owner says to drop it, delete this bullet only.
- 5 entries on the landing page, then a "View full journey" ghost button to `/about`. The full list on `/about` uses the same row component. Data from `src/data/experience.js` (fields: `period`, `role`, `org`, optional `url`). Phone: the date moves above the role, the arrow stays at the right.

### Work Process (About page)
- Reference: the owner's v1 "My Work Process" section. Centred: eyebrow "My Work Process" with the three-dot mark, heading "The Way I Design Experiences" (`font-display`, the words "Design Experiences" in `accent-text`), then a two-column grid of four cards (one column on phone), gap on the Fibonacci scale.
- Card: `surface` background, 1 px `line` border, `radius-card`. Top row: a dashed-outline pill with the number ("01." to "04.", `accent-text`, small) followed by a dashed `accent-text` line that fills the rest of the row. Below: the step title in `font-heading` and one `muted` sentence. A faint copy of the card edge peeks out behind each side (decorative, `aria-hidden`, no motion). Cards use the normal reveal motion.
- Copy (from v1, use verbatim): 01. Research & Analyze: "Understanding users, business goals, and product requirements before any pixel is drawn." 02. Plan & Structure: "Mapping user flows and information structure so the experience feels clear and logical." 03. Design & Prototype: "Turning ideas into wireframes, polished interfaces, and clickable prototypes." 04. Refine & Deliver: "Improving the design with feedback, then handing over clean files and design systems." Data lives in `site.js` (`process` array of `{ title, text }`), never in the component.

### Contact Page (`/contact`)
- Reference: the owner's contact image (25 Nov). The old global pre-footer form is removed. Contact lives on its own route; every "contact" button links to `/contact`.
- Layout: two columns from 1024 px (form about 61.8 %, "Stay connected" card about 38.2 %), one column below (form first, card after). Content width follows the page container. Top spacing 89 / 144 under the header.
- Left: eyebrow, then heading "Let's talk about your next project." in `font-display`; the words "next project." in `accent-text` (the one highlight phrase). No sub-copy that was not provided.
- Form fields (labels sit above, never placeholder only): "Your name *" (text), "Email *" (email), "I'm interested in" (select), "Your message *" (textarea, placeholder "Tell me about your project, timeline, and goals"). Field: `surface` background, 1 px `line-strong` border, `radius-card` minus 4, `text-base` (16 px minimum), focus ring 2 px `accent-text`. Required fields are marked with `*` and `aria-required`. The select shows "UI/UX Design" by default. Options (proposal, owner to confirm): UI/UX Design, Web Design, Other.
- Submit: primary lime button "Send message" (the one lime primary on this page), full width on phone, auto width on desktop. States: sending ("Sending…", button disabled), success (short confirmation, fields reset, focus moves to the message), error (inline text with icon, retry, and a LinkedIn fallback link). Honeypot field is visually hidden.
- Right card "Stay connected": the one allowed large lime block. `bg-accent`, `text-on-accent`, `radius-media`, padding 34. Title "Stay connected", then link rows (label left, small arrow right, 1 px divider using `on-accent` at 20% alpha): Dribbble, LinkedIn, Instagram. A Behance row appears only if the owner provides a URL in `site.js` socials. Links open in a new tab with `rel="noopener noreferrer"`. Card text is `on-accent` only (15.4:1).
- Footer on this page: no CTA block (it would repeat the page); only the footer row.

### Footer
- Reference: the owner's new footer image (25 Nov). Two parts.
- CTA block (every page except `/contact`): centred, two lines in `font-display`: "Got a project?" in `fg`, then "Let's talk." in `accent-text` (the one highlight phrase), then a primary lime pill "Start a conversation" linking to `/contact`. Space above the block and below it follows 89 / 144. If a lime hero button is also on screen (landing top), they never appear together because they are a full screen apart.
- Footer row below a 1 px `line` hairline: left "© 2026 Indra · Bogor, Indonesia" (`muted`, `text-sm`); right the links Works, About, Contact (`muted`, hover `fg`, 44 px touch target, current page marked with `aria-current`). The year comes from a build-time constant, not a hard-coded string. Social links are not in the footer row; they live in "Stay connected" on `/contact`. LinkedIn remains reachable from the form error state and from `/contact`.
- The footer never touches the last content section: 89 / 144 above, footer padding 55.

### Theme Toggle
- Icon button in the header area, 44 px target, `aria-pressed`, label "Switch theme". Follows system by default; choice saved in `localStorage`.

## 06. Interaction & Motion
- Only `transform`, `opacity`, `clip-path` are animated. Not `box-shadow`, `filter`, `width`, `height`, `top`, `left`.
- Tokens: easing `cubic-bezier(.22, 1, .36, 1)`; durations 500 / 800 / 1000 ms; hover transitions 300–500 ms; stagger 80 ms; reveal distance 24 px (16 px phone).
- Four motion types, played once per visit:
  1. **Heading wipe:** headline revealed top to bottom (`clip-path`).
  2. **Reveal:** fade plus rise.
  3. **Media:** image enters dimmed (overlay about 0.62–0.75) and brightens as it enters view; no zoom, no exit dim.
  4. **Read focus:** long text in case studies is bright with a soft fade at the viewport edges.
- The four motion types above are not used on header, footer or form fields. The header has only its own scroll state (Section 04).
- Failsafe: all content visible after 2.5 s if JS or the observer fails.
- Reduced motion: disable transforms, parallax, sticky-stack scaling and spotlight; use opacity only.

## 07. States
- **Loading:** skeleton using `surface` and a slow opacity pulse (no shimmer transform). Form shows "Sending…".
- **Empty:** a Works group with no projects is not rendered.
- **Error:** inline message in `fg` with an icon and text (never color alone); form error offers retry and a LinkedIn fallback link.
- **Success:** form shows a short confirmation; fields reset.
- **Image fail:** show a `surface` block with the project initials. No broken-image icons.

## 08. Responsive Design
- **Phone (< 768):** single column; Selected Works as vertical list; horizontal chapter bar in case studies; Showcase static.
- **Tablet (768–1279):** two-column grids; case-study panel becomes top bar; padding 40 px.
- **Desktop (≥ 1280):** full layouts, content max 1280 px, padding 80 px.
- Verify at 320, 390, 768, 1024, 1366, 1440, 1920 and browser zoom 90–150%.

## 09. Accessibility
- Contrast ≥ 4.5:1 for text in both themes (Section 02); non-text UI ≥ 3:1.
- Focus: visible 2 px ring using `accent-text` (lime in dark, #4A6600 in light), 2 px offset, on every interactive element. Use `outline: 2px solid transparent` as the base so the ring stays visible in forced-colors mode.
- Semantic HTML, one `h1` per page, skip-to-content link, Esc closes the mobile menu.
- Never convey meaning by color alone (badges also carry text).
- Sticky Stack and chapter panel are usable without a mouse.

## 10. Do Not
- No literal colors, spacing, radius or shadow values in components.
- No fonts other than the three above.
- No `mix-blend-mode` on scrolling or full-screen elements.
- No new effects, components or colors that are not in this file; propose them first.
