# המרחב — Design System

One system for every page, on phones, tablets and desktop. The live catalogue of every component is Storybook,
online at https://matoy7.github.io/the-space/storybook/ — rebuilt and published with the site on every push to main. Tokens live in `src/index.css` (`@theme`); the shared
controls live in `src/ui.tsx`; cards in `src/EventCard.tsx`; carousels in `src/Rail.tsx`. Pages use these — they
do not restyle controls locally.

Principles: warm, natural, calm, editorial. Photography carries the visual weight; the interface stays quiet.
No decorative elements, one accent at a time, consistency over novelty.

---

## 1. Colour

Semantic tokens (Tailwind: `bg-*`, `text-*`, `border-*`).

| Role | Token | Value | Use |
|---|---|---|---|
| Primary background | `page` | `#fdf7f3` | Every page, every screen size |
| Secondary background | `subtle` | `#f4efeb` | Empty states, inset wells, upload area |
| Surface | `surface` | `#fbf9f6` | Panels, sheets, fields |
| Card | `card` | `#f0e7de` | Every card (event, region, instructor, join step) — the header's cream |
| Control fill | `control` | `#f0e7de` | Secondary buttons, chips, tags, icon circles, the header bar |
| Pressed / placeholder | `sand` | `#eae2d7` | Hover/pressed fill of controls, image placeholders, controls on the header bar |
| Border / divider | `line` | `#e3d9cc` | 1px borders and dividers |
| Primary text | `ink` | `#221e1b` | Headings, body |
| Secondary text | `ink-muted` | `#6b645c` | Descriptions, metadata |
| Muted text | `ink-subtle` | `#8a8279` | Placeholders, disabled labels only |
| Primary action | `primary` / `primary-pressed` | `#61674e` / `#4f543f` | Olive: register, send, apply, show results; selected chips; switches |
| Price badge | `badge` / `badge-ink` | `#49382e` / `#f5e9d9` | The footer's brown with ivory text — prices stand out on cards |
| Primary soft | `primary-soft` / `primary-ink` | `#e8e6dc` / `#313526` | Soft olive fills (join step numbers) |
| Accent | `accent` / `accent-pressed` | `#8c442d` / `#733724` | Terracotta: text links, active navigation, icons, required marks |
| Error | `danger` | `#b42318` | Field errors |
| Success | `success` | `#4d6b3c` | Reserved for confirmations |
| Warning | `warning` | `#8a5a12` | Reserved for cautions |
| Photo placeholder | `hero` | `#292524` | Behind event heroes while loading |
| Footer | `footer`, `footer-ink`, `footer-muted`, `footer-line`, `footer-hover` | `#49382e` … | Footer only |

Rules: olive is the single action colour (one primary button per view); terracotta is for links and indicators, never
for filled buttons; errors use `danger`, not the brand accent. Overlays on photos: black at 40–75% only.

Contrast (WCAG): ink/page 15.6 · ink-muted/page 5.5 · white/primary 5.9 · accent/page 6.6 · danger/surface 6.3 ·
footer-muted/footer 6.8 · badge-ink/badge 9.3 · ink-muted/card 4.8 · ink-subtle/surface 3.6 (placeholders only).

## 2. Typography

Assistant (self-hosted, variable 200–800). Nothing visible below 15px.

| Role | Class | Size / line | Weight |
|---|---|---|---|
| Hero, H1 page title | `text-display lg:text-display-lg` | 28/36 → 40/48 | bold |
| H2 section | `text-heading` | 24/32 | bold |
| H3 card / item title | `text-title` | 18/24 | bold |
| H4, field label | `text-meta` or `text-body` | 15/22 · 16/24 | semibold |
| Body | `text-body` | 16/24 | regular |
| Secondary, metadata | `text-meta` + `text-ink-muted` | 15/22 | regular |
| Buttons | `text-body` (md) · `text-meta` (sm) | | semibold |
| Chips, tags | `text-meta` | | medium |
| Desktop navigation | `text-nav` | 20/28 | medium |

Large sizes carry slight negative tracking (built into the tokens).

## 3. Spacing — 8-point grid

Tailwind steps 2/4/6/8/12/16 = 8/16/24/32/48/64px. 4px only for optical pairs (label + value, icon + text).

- Page gutter: 16px on every screen. Sheets and the drawer: 24px.
- Card padding: 16px (featured card on desktop: 16px × 32px).
- Gaps: between cards 16px (24px from lg); between page sections 32px (48px from lg); heading → content 16px.
- Page top: 16px (32px md, 48px lg). Page bottom: 48px (64px lg).

## 4. Layout

- Breakpoints: `md` 768 (desktop header, footer columns), `lg` 1024 (desktop layouts).
- One column: `max-w-page` 992px (= 960 content + 16px gutters). Full-bleed blocks inside it (heroes, panels):
  `max-w-content` 960. Forms, sheets and long reading text: `max-w-reading` 640.
- Grids: listing cards 1 → 2 (md) → 3 (lg) columns; instructor cards 1 → 2 (lg).
- Carousels show whole cards: 256px cards with a peek on phones, 2 per view on tablets, 3 per view on desktop.

## 5. Shape and elevation

| | Token | Use |
|---|---|---|
| Radius M | `rounded-card` 16px | Every in-page box: cards, panels, heroes, images, fields, empty states |
| Radius L | `rounded-sheet` 24px | Surfaces attached to a screen edge: sheets, footer, page panels, bottom bar |
| Pill | `rounded-control` | Buttons, icon buttons, chips, tags, badges |
| Resting | `shadow-card` | Cards, page heroes |
| Raised | `shadow-raised` | Card hover, the featured card, floating carousel arrows |
| Bar | `shadow-bar` | Bars fixed to the bottom edge |
| Border | 1px `border-line` (`/60` on cards) | Cards, fields, dividers |

Avatars and status dots are circles (`rounded-full`); everything else uses the three radii above.

## 6. Components (`src/ui.tsx` unless noted)

| Component | API | Spec |
|---|---|---|
| Button | `buttonClass(variant, size, extra)` | `primary` (olive) · `secondary` (control); `md` 48px · `sm` 40px; hover/active darken, focus ring, disabled 50% |
| Icon button | `iconButtonClass(variant, extra)` | 44px pill; `soft` (control) · `ghost` · `bar` (on the header) · `photo` (over images) |
| Chip | `chipClass(selected)` | 40px; selected = primary, else sand (reads on cards and the page); use with `aria-checked`/`aria-pressed` |
| Tag / badge | `tagClass` | 32px, static, sand fill (reads on cards and the page) |
| Text link | `textLinkClass` | Accent, 40px touch height ("הצג הכל", "להמשך קריאה", maps) |
| Field | `fieldClass(invalid)`, `fieldSurface`, `fieldLabelClass`, `fieldErrorClass` | 48px, surface fill, line border, `danger` when invalid; visible labels on every form |
| Card shell | `cardClass`, `cardHover` | 16px radius, line/60 border, `card` fill, `shadow-card`; hover `shadow-raised` |
| Page hero | `<PageHero title subtitle photo>` | 176px / 256px (lg), right-hand shade, h1 + subtitle |
| Section header | `<SectionHeader title actionHref>` | H2 + accent "הצג הכל" |
| Empty state | `<EmptyState text action>` | `subtle` block, muted text, optional secondary-sm action |
| Register | `<RegisterButton event>` | Primary button; disabled with the status label when registration isn't open |
| Event card | `EventCard` (`EventCard.tsx`) | `featured` (hero) · `rail` (carousels) · `list` (grids) · `row` (host page); 3:2 photo, date/price row, title, location |
| Region card | `RegionCarousel.tsx` | Same frame as the rail event card |
| Carousel | `<Rail label>` + `railItem` (`Rail.tsx`) | Drag with momentum, touch, trackpad, keyboard; 44px arrows from md |
| Header / nav | `App.tsx`, `useSmartHeader.ts` | 96px desktop bar (`control`), 64px mobile bar + drawer; 2px accent underline on the active item; smart sticky: slides out (220ms ease-out) after 8px of scrolling down, back on 8px up, always shown near the top |
| Footer | `SiteFooter` (`App.tsx`) | On every page; brand column + three link groups |
| Sheets | `FilterSheet.tsx`, `LocationSheet.tsx` | `rounded-sheet` top, 640px max, 40% black scrim |

States everywhere: hover (desktop) one step darker fill or `shadow-raised`; active = pressed fill + 0.97 scale;
focus-visible = 2px accent ring (global); disabled = 50% opacity, no press.

### Layering (z-index)

Components keep their internal layers inside their own stacking context (`isolate`), so page content never rises
above the chrome. Page scale: content 0 · event bottom bar 20 · toast 30 · sticky header 40 · drawer / sheets 50.

## 7. Images

- Event cards 3:2; featured card 8:3 on desktop (300–360px tall on phones) with per-image focal points;
  page heroes 176/256px; event and instructor covers 208/360px.
- `object-cover`, 16px radius, `sand` placeholder; large files only from 1024px (`<Photo>`).
- Overlays only where text sits on a photo (featured card, page heroes).

## 8. RTL

Hebrew-first: logical properties (`ms`/`me`/`ps`/`pe`/`start`/`end`) throughout; the first carousel card is on the
right and the left arrow moves forward; back arrows point right; phone/email fields stay right-aligned.

## 9. Demo content

`src/data.ts` → "DEMO EVENTS" holds temporary sample activities for the carousels; remove before launch.
