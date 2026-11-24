# DESIGN.md - Portfolio V2 ("INDRA.")

Read with PRD.md and AGENTS.md. Palette status: **Option B (Neutral + Blue) is the default** until the owner picks A, B or C from the preview. Switching palette means changing values in Section 02 only; no component may change.

## 01. Design Direction
Create a high-end, editorial and tactile interface.
Style: Tactile Minimalism 2026, with a dark theme as primary and a light theme as secondary.
Vibe: deep, quiet, physical and highly legible, in the spirit of tools like Raycast (near-neutral black, hairline borders, soft glow), but with INDRA's own blue accent.
- Avoid clutter, noisy backgrounds and unnecessary borders.
- Quiet, purposeful physics: subtle lift, soft glow, no bounce.
- Grain: a small static SVG tile (≤ 2 KB) as a background texture at 3–5% opacity. **No `mix-blend-mode`, no full-screen blended overlay.** Opacity is set per theme.
- Persona A (recruiter) wins: if a visual effect slows or confuses the first 60 seconds, drop the effect.

## 02. Color Tokens
Colors are CSS variables that change with `data-theme` on `<html>` (`dark` | `light`), then mapped into Tailwind v4 with `@theme inline`. Never use literal hex codes inside components.

Token names (utility examples): `ink` → `bg-ink`, `surface` → `bg-surface`, `line` → `border-line`, `fg` → `text-fg`, `muted` → `text-muted`, `accent` → `text-accent`/`bg-accent`.

```css
:root, [data-theme="dark"] {
  --ink: #09090B;        /* page background */
  --surface: #141416;    /* cards, form fields, elevated areas */
  --line: rgb(255 255 255 / 0.09);
  --fg: #F4F4F5;         /* primary text */
  --muted: #A1A1AA;      /* metadata, descriptions */
  --accent: #5AA9FF;     /* active states, glow, dots, focus ring */
  --grain-opacity: 0.05;
  color-scheme: dark;
}
[data-theme="light"] {
  --ink: #FAFAFA;
  --surface: #FFFFFF;
  --line: rgb(9 9 11 / 0.10);
  --fg: #09090B;
  --muted: #5F5F68;
  --accent: #1D4ED8;     /* darker so it passes AA on light */
  --grain-opacity: 0.035;
  color-scheme: light;
}
@theme inline {
  --color-ink: var(--ink);
  --color-surface: var(--surface);
  --color-line: var(--line);
  --color-fg: var(--fg);
  --color-muted: var(--muted);
  --color-accent: var(--accent);
}
```
Rules:
- `accent` is used sparingly: focus ring, glow, status dots, "Real project" badge, active nav/chapter, spotlight. Never for body text blocks.
- Text on a filled primary button uses `ink` on `fg` background (inverted), never accent.
- Measured contrast (WCAG): dark: fg/ink 18.1, muted/ink 7.8, muted/surface 7.2, accent/ink 8.1, accent/surface 7.5. Light: fg/ink 19.1, muted/ink 6.1, muted/surface 6.3, accent/ink 6.4, accent/surface 6.7. All ≥ 4.5.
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
- One highlight rule: highlighted words in headings use `accent`; one H2 weight site-wide.

## 04. Layout & Spacing
- Canvas 1440 px; content container max 1280 px, centered.
- Horizontal padding: 20 px (phone), 40 px (tablet, from 768), 80 px (desktop, from 1280).
- Breakpoints: 640, 768, 1024, 1280 (Tailwind defaults). Design phone, tablet and desktop separately; do not just shrink desktop.
- Spacing scale (Fibonacci), token `space-1…8`: 4, 8, 13, 21, 34, 55, 89, 144 px. Section vertical spacing: 89 px (phone/tablet) and 144 px (desktop) between major sections.
- Split layouts use about 61.8 / 38.2 (e.g. case-study content vs sticky panel).
- Image ratios: 1:1, 3:2, 16:10 only (Showcase tiles use 16:10 in the middle column and 8:9 in the outer columns). Project cards use 16:10.
- Radius tokens: `radius-card` 16 px, `radius-media` 24 px, `radius-pill` full. No sharp corners.
- No horizontal overflow from 320 to 1920 px; touch targets ≥ 44 px.
- Header and navigation: keep the approved v1 elements: INDRA. wordmark left, Home / Works / About centred, theme toggle and Contact on the right (phone: INDRA. and a menu button). Colors, fonts and radius come from the v2 tokens.
- Header scroll state (reference: Super 8 header, owner's video): **Top of page:** no capsule. The header is transparent and its content follows the page container (INDRA. aligned to the left content edge, theme toggle and Contact aligned to the right content edge, nav centred), so it lines up with the page. **After about 80 px of scroll:** it becomes a compact floating pill centred at the top: the same elements, now inside a narrower pill with a translucent `surface` background (about 0.72 alpha), static `backdrop-filter: blur(14px)`, a thin `line` border and a slight lift. Only `transform`, `opacity` and `clip-path` are animated; width is never animated. Build it with a full-width background pseudo-element whose `clip-path: inset(0 var(--pill-inset) round 999px)` narrows it, while the left group and right group move inward with `transform: translateX(...)` by the same inset (compute the inset with container query units or one CSS variable set on resize). The state is toggled by one passive, rAF-throttled scroll listener that adds a class, and reverts at the top. On phones the pill keeps the full width (blur background only, no narrowing). With reduced motion the state changes without animation. If `backdrop-filter` is unsupported, use an opaque `surface`.

## 05. Component Rules
### Project Card
- Background `surface`, 1 px `line` border, `radius-card`, 16:10 image, category pills (max 3), title (`font-heading`).
- Hover (only inside `@media (hover: hover)`): `translateY(-4px) scale(1.015)` and a glow. The glow is a pseudo-element with `box-shadow` using `accent`, and only its **opacity** transitions. Never transition `box-shadow` itself.
- Whole card clickable, keyboard focusable.

### Badges and Tags
- Category pills (max 3 per project, text only, neutral `line` border, `muted` text) appear on project cards and stack tabs. "Projects", "Case Studies" and "Explorations" appear only as filter labels on `/works` and as group headings on `/works`.
- Pill, `text-xs`. "Real project" badge: accent border and text. "Case study" badge: neutral `line` border, `muted` text.
- Tech/status pills: inline-flex, small dot (6 px) in `accent` with a soft glow before the text.

### Buttons
- Primary: `bg-fg text-ink`, pill, `font-heading`. Hover: `translateY(-2px)`. No magnetic effect in v2.0.
- Secondary: transparent, 1 px `line` border, `text-muted`, hover `text-fg`.
- Disabled only while submitting.

### Hero (Spotlight)
- Layout: **centred** (reference: the owner's v1 hero and the Zainal hero). Order: greeting line "Hi! I'm Indra, UI/UX Designer" (small, `muted`, name in `fg`), then the headline "Designing with purpose, crafting clear experiences and usable interfaces." (three lines at 1024 px and wider, `font-display` Bold 700 (never ExtraBold), `text-hero`, line-height 1.05, tracking -0.03em, final full stop in `accent`; no forced no-wrap and no extra breakpoint: at 72 px the longest line is about 920 px and fits the 1120 px container), then two buttons and the location line. Buttons: "Explore Works" (filled, `fg` background, arrow icon, scrolls to Selected Works) and "Let's Collaborate!" (outlined, arrow icon, scrolls to `#contact`). LinkedIn is not a hero button; it stays in the footer. There is no separate sub-copy. Everything is centred horizontally and the block is centred vertically in the first screen (`min-h-svh` minus the header). Headline in `font-display`, very tight tracking, final full stop in `accent`; sub-copy in `muted`, about 60 characters wide.
- Radial glow of `accent` (about 30% alpha) follows the pointer behind the headline. Pointer: fine only, never on touch or reduced motion. Hero is complete without it.

### Selected Works (Sticky Stack, 4 cards)
- Style: stacked tabs **[LOCKED]**. Cards stick with a 64 px offset so each covered card keeps a visible 64 px tab strip: round 36 px project icon (logo, or initials on the project color), short title (`font-heading`), and 1–3 category pills on the right. No numbering. Covered cards shrink slightly so the stack reads as depth (scale 0.96 per level, `transform` only, origin top center) and an overlay darkens them up to 0.3 (reference: oaksun.studio Featured Work). On desktop with a fine pointer, hovering a card shows a small pill label "Open" that follows the cursor (`transform` only; not on touch, not with reduced motion). Below the strip sits the 16:10 image. The whole card links to the case study.
- Below 720 px, reduced motion or no JS: plain vertical list. There is no fifth card. After the last card, outside the stack, a **"See All Work"** pill button (outlined, `font-heading`, 44 px minimum height, centred) links to `/works`; it is a normal element, never sticky and never covered, and the stack ends before it (reference: oaksun.studio).

### Showcase (scroll-linked wall)
- Name in code and docs: **Showcase** (scroll-linked wall). Reference: the owner's Zainal video. It is NOT a plain column-speed parallax; it is scroll-linked: a zoom-out scale plus vertical offsets between columns, both driven by one progress value.
- Layout: exactly 9 images in 3 columns of 3, directly below the hero, full width. Grid columns `1fr 1.8fr 1fr` (middle column wider), 13 px gaps, `radius-card`, uniform rectangles: every row has the same height; middle column tiles 16:10, outer column tiles 8:9 (so a row lines up as one band). No mixed heights. The wall sits in an `overflow: hidden` frame the width of the viewport.
- Progress `p` (0 to 1): `p = clamp((vh - rect.top) / rect.height, 0, 1)` where `rect` is the section. `p = 0` when the section top enters the bottom of the viewport; `p = 1` when the section bottom reaches the bottom of the viewport.
- Zoom-out: the whole wall scales from `1.35` at `p = 0` to `1` at `p = 1` (`transform: scale`, origin centre). At the start the middle column is dominant and the outer columns are cropped by the viewport edge; at the end all three columns sit fully in view. Scrolling back up reverses it (zoom-in). Linear in `p` with light smoothing only.
- Column offsets: the middle column starts `-55 px` and the outer columns start `+89 px` on the Y axis and all three move to `0` at `p = 1` (`translateY`), so the gaps between cards start misaligned and line up neatly at the bottom of the section. Values scale with a CSS variable so they can be tuned in one place.
- Only `transform` is animated. One handler in `scroll-loop.js`, read once per frame. Phone (< 768 px) and reduced motion: no animation, wall rendered in its final state (`scale 1`, all offsets `0`), columns collapse to 2 or 3 narrow columns without bleed.
- **Placeholders:** the wall always renders exactly 9 tiles. Slot N uses `src/assets/images/wall/wall-0N.(jpg|jpeg|png|webp)` when that file exists, otherwise a neutral dummy tile (a soft `surface` gradient, no text, no initials, no icon, `aria-hidden`). Replacing a dummy means dropping the file with the right name; no code change.

### Works Index (`/works`, with filter pills)
- Reference: the owner's Super 8 style Works page (filter pills under the title). Page header: large title "Selected Work" in `font-display` (last word "Work" in `accent`). Under it a thin `line` rule, then one row: the filter pills on the left and a short description aligned right on desktop (the description text comes from `site.js`; omitted if absent; wraps under the pills on phone).
- Filter pills (short labels): **All**, **Projects**, **Case Studies**, **Explorations**. "All" is selected by default. Pill style: `font-body` small, `radius-full`, 1 px `line` border, `muted` text; selected pill = `fg` background with `ink` text. A pill whose category has no entries is not rendered. Pills are real `<button>` elements in a group with `aria-pressed`; keyboard operable; visible focus ring. The filter works with vanilla JS by toggling the `hidden` attribute on cards (no page reload, no layout animation); with JS off, all cards show. The count of visible cards is announced in a polite live region.
- Grid: two columns from 768 px (one column below), gap 13 px. One flat grid, no group headings. Each card: image 4:3 with `radius-media`, and one `surface` pill overlaid at the bottom-left of the image holding the project name, a small dot, and its 1 to 2 category words (for example "KRIS · UI/UX"). No separate title below the image. The whole card is one link with an accessible name (project name and type).
- Categories come from `type` (`project`, `case-study`, `exploration`), not from the free-text `categories`, which only fill the overlay pill.
- Same project data as the landing Selected Works; no sticky stacking; cards use the normal reveal motion. Hover: image scales to 1.03 inside its frame (transform only); touch has no hover dependence.

### Case Study (split-screen)
- Left panel sticky: project name, meta (role, duration, tools, platform, live link), chapter list with active marker. Right: narrative and images. Phone/tablet: horizontal chapter bar stuck at top; meta becomes a compact block.

### About Preview (landing)
- Reference: the owner's v1 About section. Two columns on desktop: left a rounded portrait (`radius-media`, 4:5), right the eyebrow "About Me" with the three-dot mark, heading "Who is Indra?" ("Indra" in `accent`), the v1 paragraph, a "More About Me" pill button with a round arrow icon (to `/about`), then skill pills (UX Research, Wireframing, UI Design, Prototyping, Design Systems, Responsive Design) and a stats row (digital projects, internships, years of experience) with a dot separator. One column on phone (portrait first). A missing portrait is a neutral `surface` tile with initials, never a broken-image icon. Stats numbers come only from `site.js` and must be true.

### Journey Timeline
- Reference: the owner's v1 "My Career Journey" (video). Two columns on desktop: left, eyebrow "Experience" with the three-dot mark, heading "My Career Journey" and a short description (sticky while the list scrolls); right, a vertical timeline: a thin `line` track with round nodes; a blue (`accent`) progress line fills as the section scrolls (`transform: scaleY`, one rAF handler) and each node turns `accent` once passed. Each entry is a `surface` card: round initials chip, role (small, `accent`), organisation (`font-heading`, `fg`), place or programme (`muted`), and the date range on the right. No expand chevron until entries have real details. 5 entries on the landing page, then a "View full journey" link to `/about`; reduced motion shows the line filled. Data from `src/data/experience.js`.

### Work Process (About page)
- Reference: the owner's v1 "My Work Process" section. Centred: eyebrow "My Work Process" with the three-dot mark, heading "The Way I Design Experiences" (`font-display`, the words "Design Experiences" in `accent`), then a two-column grid of four cards (one column on phone), gap on the Fibonacci scale.
- Card: `surface` background, 1 px `line` border, `radius-card`. Top row: a dashed-outline pill with the number ("01." to "04.", `accent`, small) followed by a dashed `accent` line that fills the rest of the row. Below: the step title in `font-heading` and one `muted` sentence. A faint copy of the card edge peeks out behind each side (decorative, `aria-hidden`, no motion). Cards use the normal reveal motion.
- Copy (from v1, use verbatim): 01. Research & Analyze: "Understanding users, business goals, and product requirements before any pixel is drawn." 02. Plan & Structure: "Mapping user flows and information structure so the experience feels clear and logical." 03. Design & Prototype: "Turning ideas into wireframes, polished interfaces, and clickable prototypes." 04. Refine & Deliver: "Improving the design with feedback, then handing over clean files and design systems." Data lives in `site.js` (`process` array of `{ title, text }`), never in the component.

### Contact Form (pre-footer)
- Space between the last content section and the Contact block is 89 / 144 (section spacing). Space between the end of the form and the footer is also 89 / 144; the footer never touches the form.
- Three fields: Name, Email, Message. Field: `surface` background, 1 px `line`, `radius-card` minus 4, `text-base` (16 px minimum to avoid iOS zoom). No scroll effects on fields.
- Footer: location, Dribbble, LinkedIn, Instagram links. No email, no CV link.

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
- **Phone (< 768):** single column; Selected Works as vertical list; horizontal chapter bar in case studies; Art Wall slowed or off.
- **Tablet (768–1279):** two-column grids; case-study panel becomes top bar; padding 40 px.
- **Desktop (≥ 1280):** full layouts, content max 1280 px, padding 80 px.
- Verify at 320, 390, 768, 1024, 1366, 1440, 1920 and browser zoom 90–150%.

## 09. Accessibility
- Contrast ≥ 4.5:1 for text in both themes (Section 02); non-text UI ≥ 3:1.
- Focus: visible 2 px ring using `accent`, 2 px offset, on every interactive element. Use `outline: 2px solid transparent` as the base so the ring stays visible in forced-colors mode.
- Semantic HTML, one `h1` per page, skip-to-content link, Esc closes the mobile menu.
- Never convey meaning by color alone (badges also carry text).
- Sticky Stack and chapter panel are usable without a mouse.

## 10. Do Not
- No literal colors, spacing, radius or shadow values in components.
- No fonts other than the three above.
- No `mix-blend-mode` on scrolling or full-screen elements.
- No new effects, components or colors that are not in this file; propose them first.

## Appendix: alternative palettes (swap Section 02 values only)
| Token | A · Ink Blue dark | A light | C · Neutral + Coral dark | C light |
|---|---|---|---|---|
| ink | #0A0B10 | #F6F7FB | #09090B | #FAFAFA |
| surface | #161822 | #FFFFFF | #141416 | #FFFFFF |
| fg | #F3F4F6 | #0A0B10 | #F4F4F5 | #09090B |
| muted | #8B92A5 | #5B6275 | #A1A1AA | #5F5F68 |
| accent | #60A5FA | #1D4ED8 | #FF6363 | #C62828 |

All values in the appendix pass 4.5:1 for text in their theme (measured).
