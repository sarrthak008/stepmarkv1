# STEPMARK — DESIGN.md

The single source of truth for how StepMark looks and moves.
Every component must use the tokens here. Do not invent colors, sizes or easings.

---

## 1. Design principles (Apple HIG feel)

1. **Clarity** — text is readable, icons are simple, one clear action per area.
2. **Deference** — the content (trip photos, itineraries) is the hero. UI stays quiet.
3. **Depth** — soft layers, light blur on nav and sheets, gentle shadows. Not heavy effects.
4. **Space** — generous whitespace. When in doubt, add more space, remove a border.
5. **One accent** — one accent color for actions. Everything else is neutral.
6. **Consistent motion** — short, smooth, purposeful. Never flashy.
7. **No heavy gradients** — flat surfaces. The only gradient allowed is a dark scrim on hero images so text stays readable.

---

## 2. Color tokens

Defined as CSS variables in `src/styles/tokens.css` and mirrored in `src/config/theme.config.ts`.
Light is `:root`, dark is `[data-theme="dark"]`. Theme can be `light`, `dark` or `system`.

### 2.0 Hero sky (the one allowed gradient)

The home hero is the **only** surface allowed to use gradients. It uses a soft vertical sky gradient plus inline SVG cloud/flight artwork (`src/components/motion/SkyBackground.tsx`) and fades into the page background.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--sky-top` | `#6FB7F2` | `#0B1B3A` | hero sky top |
| `--sky-mid` | `#A9D4F5` | `#12264A` | hero sky middle |
| `--sky-bottom` | `#E8F2FB` | `#1A2F5A` | hero sky bottom / fade |
| `--cloud-stroke` | `rgba(255,255,255,0.85)` | `rgba(255,255,255,0.25)` | outline clouds / flight contrast |
| `--cloud-fill` | `rgba(255,255,255,0.85)` | `rgba(255,255,255,0.08)` | soft clouds |
| `--flight-line` | `rgba(255,255,255,0.75)` | `rgba(255,255,255,0.30)` | dashed path lines |

Rules: no other page/section/component gradients. The hero gradient must fade to `--bg` at the bottom so content transitions cleanly into the page.

### 2.1 Neutrals

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#000000` | page background |
| `--bg-secondary` | `#F5F5F7` | `#1C1C1E` | sections, grouped areas |
| `--bg-tertiary` | `#E8E8ED` | `#2C2C2E` | inputs, chips |
| `--surface` | `#FFFFFF` | `#1C1C1E` | cards |
| `--surface-raised` | `#FFFFFF` | `#2C2C2E` | sheets, popovers |
| `--label` | `#1D1D1F` | `#F5F5F7` | primary text |
| `--label-secondary` | `#6E6E73` | `#A1A1A6` | secondary text |
| `--label-tertiary` | `#86868B` | `#6E6E73` | hints, placeholders |
| `--separator` | `rgba(0,0,0,0.12)` | `rgba(255,255,255,0.16)` | hairlines |
| `--fill` | `rgba(120,120,128,0.12)` | `rgba(120,120,128,0.24)` | toggles off, skeleton |
| `--overlay` | `rgba(0,0,0,0.4)` | `rgba(0,0,0,0.6)` | modal backdrop |
| `--nav-bg` | `rgba(255,255,255,0.72)` | `rgba(28,28,30,0.72)` | navbar (with blur) |

### 2.2 Accent (set in `theme.config.ts`, default below)

| Token | Light | Dark |
|---|---|---|
| `--accent` | `#0071E3` | `#2997FF` |
| `--accent-hover` | `#0077ED` | `#4DA9FF` |
| `--accent-pressed` | `#006EDB` | `#1A88F0` |
| `--accent-soft` | `rgba(0,113,227,0.10)` | `rgba(41,151,255,0.18)` |
| `--on-accent` | `#FFFFFF` | `#FFFFFF` |

Admin can pick from this approved accent list in Settings → Appearance (blue, green, orange, indigo, teal, pink). Each has a light and dark value. Contrast must pass WCAG AA.

### 2.3 Semantic colors

| Token | Light | Dark |
|---|---|---|
| `--success` | `#248A3D` | `#30D158` |
| `--warning` | `#B25000` | `#FF9F0A` |
| `--danger` | `#D70015` | `#FF453A` |
| `--info` | `#0071E3` | `#64D2FF` |
| `--star` | `#FF9F0A` | `#FFD60A` |

Use semantic colors only for status (booking status, validation, toasts). Backgrounds for status badges use the color at 12% opacity.

---

## 3. Typography

**Font stack (no external font needed on Apple devices; Inter loaded with `next/font` as fallback):**
```
-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
```
Marathi/Hindi fallback: `"Noto Sans Devanagari"`.

| Style | Desktop | Mobile | Weight | Line | Tracking |
|---|---|---|---|---|---|
| Display (hero) | 72px | 40px | 700 | 1.05 | -0.03em |
| Title 1 | 48px | 32px | 700 | 1.1 | -0.025em |
| Title 2 | 32px | 24px | 600 | 1.15 | -0.02em |
| Title 3 | 24px | 20px | 600 | 1.2 | -0.015em |
| Headline | 18px | 17px | 600 | 1.3 | -0.01em |
| Body | 17px | 16px | 400 | 1.5 | 0 |
| Callout | 15px | 15px | 400 | 1.45 | 0 |
| Subhead / Caption | 13–14px | 13px | 400–500 | 1.4 | 0 |
| Footnote | 12px | 12px | 400 | 1.35 | 0.01em |

Rules: max 2 weights per screen area, line length 60–75 characters for reading text, never all-caps for long text, numbers in prices use tabular figures (`font-variant-numeric: tabular-nums`).

---

## 4. Spacing, grid, radius, shadow

**Spacing scale (4pt base):** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 120`
Section vertical padding: desktop `120px`, tablet `80px`, mobile `56px`.

**Layout**
| Breakpoint | Range | Columns | Gutter | Side margin | Max width |
|---|---|---|---|---|---|
| Mobile | ≤ 640 | 4 | 16 | 20 | 100% |
| Tablet | 641–1024 | 8 | 24 | 32 | 100% |
| Desktop | 1025–1439 | 12 | 24 | 48 | 1200 |
| Large | ≥ 1440 | 12 | 32 | auto | 1320 |

Reading/forms column max width: `680px`. Admin content max width: `1440px`.

**Radius:** `--r-xs 6` · `--r-sm 10` · `--r-md 14` · `--r-lg 20` · `--r-xl 28` · `--r-full 999`
Buttons = `--r-full` (pill) for primary CTAs, `--r-sm` for admin dense buttons. Cards = `--r-lg`. Inputs = `--r-md`. Sheets = `--r-xl` on top corners. Use continuous (smooth) corners; do not mix radii inside one component.

**Shadows (soft, low contrast; in dark theme rely on surface color, not shadow):**
- `--shadow-1`: `0 1px 2px rgba(0,0,0,0.06)`
- `--shadow-2`: `0 4px 16px rgba(0,0,0,0.08)` (cards on hover)
- `--shadow-3`: `0 12px 40px rgba(0,0,0,0.14)` (menus, sheets)

**Materials:** blur is only for navbar, mega menu, bottom bars and sheets: `backdrop-filter: saturate(180%) blur(20px)` with `--nav-bg`. Provide a solid fallback when blur is not supported.

**Borders:** prefer none. When needed use `1px solid var(--separator)`.

---

## 5. Iconography (Remix Icon)

- Package: `@remixicon/react`. No other icon library.
- Style: **line** variants (`-line`) by default; **fill** (`-fill`) only for the active/selected state.
- Sizes: 16 (inline), 20 (buttons, nav), 24 (feature tiles), 32 (empty states).
- Color: `currentColor`. Icon-only buttons need `aria-label`.
- Wrap in one `<Icon name size />` component so size and color stay consistent.
- Suggested names:
  - Nav and general: `RiHome5Line`, `RiSearchLine`, `RiMenuLine`, `RiCloseLine`, `RiUser3Line`, `RiHeart3Line`/`RiHeart3Fill`, `RiSunLine`, `RiMoonLine`, `RiBellLine`, `RiSettings3Line`, `RiArrowRightLine`, `RiArrowRightUpLine`
  - Trip types: `RiLandscapeLine`, `RiMotorbikeLine`, `RiBearSmileLine`, `RiSuitcase3Line`, `RiBuildingLine`, `RiPlantLine`, `RiTeamLine`, `RiEarthLine`
  - Services: `RiHotelBedLine`, `RiCarLine`, `RiTaxiLine`, `RiPlaneLine`, `RiTrainLine`, `RiCompass3Line`
  - Actions: `RiPhoneLine`, `RiWhatsappLine`, `RiMailLine`, `RiMapPin2Line`, `RiCalendarLine`, `RiGroupLine`, `RiStarFill`/`RiStarLine`, `RiShareLine`, `RiShieldCheckLine`

---

## 6. Components

### 6.1 Buttons
| Variant | Look | Use |
|---|---|---|
| Primary | `--accent` fill, white text, pill, height 48 (44 mobile) | main action, one per view |
| Secondary | `--accent-soft` fill, accent text | supporting action |
| Tertiary / Text | no fill, accent text, arrow icon | "Learn more" links |
| Plain | `--bg-tertiary` fill, label text | neutral |
| Destructive | `--danger` text on soft red fill | delete, cancel |
Sizes: `sm 36`, `md 44`, `lg 52`. Horizontal padding 20–28. Focus ring: `2px` accent outline with `2px` offset. Disabled: 40% opacity. Loading: inline spinner, width does not jump.

### 6.2 Navbar
- Height 56 (mobile) / 64 (desktop), sticky, translucent blur, hairline separator appears after scroll.
- Left: logo (from `brand.config.ts`, light/dark version). Center: nav items from `nav.config.ts`. Right: search, theme toggle, "Plan a trip" button, account.
- **Mega menu** (Trips): opens under the navbar, full width, 4 columns. Each column = trip type with its Remix icon, title, and sub types list. Footer row: "View all trips". Closes on outside click and Esc.
- **Mobile:** hamburger opens a full-screen sheet, large 28px rows, accordion for types, big "Plan a trip" button at the bottom.

### 6.3 Trip card
- Image 4:3 (`--r-lg`), type chip on image (soft blur chip), heart button top-right.
- Below: title (Headline), location + duration (Subhead, secondary), price "From ₹X / person", rating with star.
- Badges: "New", "Upcoming", "Few seats left" (warning), "Sold out" (disabled look).
- Hover: card lifts 4px, shadow-2, image scales 1.04 over 600ms.

### 6.4 Inputs and forms
- Height 48, radius `--r-md`, fill `--bg-tertiary`, no border; on focus 2px accent ring.
- Label above (Subhead, secondary). Helper or error text below (Footnote). Error uses `--danger`.
- Aadhaar input: numeric keypad, auto-spaced `XXXX XXXX XXXX`, live valid/invalid check icon, consent checkbox below.
- Group related fields in rounded grouped sections like iOS forms (rows separated by hairlines).
- Date pickers open as popover (desktop) or bottom sheet (mobile).

### 6.5 Seat picker
- Stepper (− 2 +) for simple trips; grid of rounded squares for numbered seats.
- States: available (`--bg-tertiary`), selected (`--accent`), booked (`--fill`, strikethrough icon), held (warning outline).
- Sticky summary bar: seats, price total, **Continue** button.

### 6.6 Star rating and reviews
- 5 stars, size 32 in form, 16 in cards. Empty = `--fill`, filled = `--star`.
- Hover previews on desktop; tap on mobile. Keyboard: arrow keys change value.
- Review card: avatar initial, name, stars, date, text, optional trip chip. Radius `--r-lg`, `--surface`.

### 6.7 Settings UI (admin) — iOS Settings style
- **Grouped list:** rounded container (`--r-lg`, `--surface`) with rows separated by inset hairlines.
- **Row:** leading icon tile (28px, rounded 8, tinted), title, optional value, trailing chevron, toggle, or segmented control.
- **Toggle:** 51×31, thumb 27, off = `--fill`, on = `--success` (use accent only for brand toggles).
- **Segmented control:** for Light / Dark / System; sliding thumb animation.
- Desktop: two-pane (list left 320px, detail right). Mobile: push navigation with back button and large title that collapses on scroll.
- Search field at top filters settings.
- Save is instant with an "Saved" toast; destructive changes ask for confirmation.

### 6.8 Admin layout
- Sidebar 264px (collapsible to 72px icons), `--bg-secondary`, active item = `--accent-soft` + accent text.
- Top bar: breadcrumb, search ⌘K, notification bell with badge, avatar menu.
- Content on `--bg`. Stat cards use `--surface`, radius `--r-lg`, no gradients, number in Title 2.
- Data tables: sticky header, row hover `--bg-secondary`, status badges, row actions menu. On mobile become stacked cards.
- Charts: single accent line/bars, light gridlines, tooltips as small popovers.

### 6.9 TipTap editor (admin)
- Toolbar is a rounded, blurred floating bar (sticky). Buttons 36px with Remix icons, active state = `--accent-soft`.
- Content area uses the same typography as the public itinerary so preview = reality.
- "Add day" button inserts a styled Day block ("Day 1 — Title"). Slash `/` menu for quick blocks. Image upload with progress.
- Split view: Edit | Preview (desktop), tabs on mobile.

### 6.10 Itinerary view (public)
- Accordion per day: header row with day number pill, title, duration/distance chips, chevron. Body = sanitized HTML styled with Body typography, images radius `--r-md`.
- Vertical timeline line (`--separator`) with accent dot for each day on desktop.
- "Expand all" toggle.

### 6.11 Toasts, modals, sheets
- Toast: pill, blurred surface, icon + one line, top-center desktop / top mobile, auto-hide 4s.
- Modal: centered, `--r-xl`, `--shadow-3`, scale-in 0.96→1. Sheet (mobile): slides up, drag handle, `--r-xl` top corners.
- Notification toast (FCM foreground): title, body, "View" action.

### 6.12 Footer
- `--bg-secondary`, columns generated from `footer.config.ts` and trip types (`showInFooter`): Trips by type (with sub types), Services (Stays, Cars & Cabs, Flights, Trains, Guides), Company (About, Team, Partner, Become a Guide), Legal (Terms, Privacy, Cancellation & Refund, Payment, Booking, Safety, FAQ, Insurance).
- Logo from config, social icons, call and WhatsApp row, copyright. Small footnote typography.

### 6.13 Floating actions
- WhatsApp and Call: 52px circles, `--surface-raised`, shadow-2, icon accent. Stack vertically bottom-right, 20px from edges, above mobile bottom safe area. Appear after 300px scroll with a fade/scale.

---

## 7. Page layout notes

- **Hero (Home):** full-viewport image or video poster with dark scrim (`rgba(0,0,0,0.35)` flat, or linear to 0.55 at bottom). Display headline in white, tagline below, glass search bar (blur) with 3 fields + button. Under it a **segmented control: "Newly added | Upcoming"** and a horizontally scrolling row of trip cards (snap scroll on mobile).
- **Sections** alternate `--bg` and `--bg-secondary`. Each section: Title 1 centered or left-aligned heading, short subhead, content.
- **Trip detail:** two columns on desktop (content 8 cols, sticky booking card 4 cols). Mobile: content first, sticky bottom bar with price and "Book seats" opening a sheet.
- **Recommended trips:** same card grid, heading "You may also like", 4 columns desktop / 2 tablet / horizontal scroll mobile.
- **Review page:** centered card max 560px, large stars, calm layout.

---

## 8. Motion system (GSAP + Lenis) — follow `animation.config.ts`

Config lives in `src/config/animation.config.ts`.

```ts
export const motion = {
  duration: { instant: 0.12, fast: 0.2, base: 0.35, slow: 0.6, hero: 0.9 },
  ease: {
    standard: "power2.out",            // default
    emphasized: "expo.out",            // hero, sheets
    spring: "back.out(1.6)",           // stars, hearts, toggles
    inOut: "power2.inOut",             // page transitions
  },
  stagger: { tight: 0.04, base: 0.06, loose: 0.1 },
  distance: { sm: 8, md: 16, lg: 24 },  // px for reveal movement
  scroll: { start: "top 85%", once: true },
  lenis: { duration: 1.1, smoothWheel: true, touchMultiplier: 1.5, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) },
};
```

**Rules**
- Animate `transform` and `opacity` only.
- Hover/press: `fast` (0.2s). Reveals: `base`–`slow`. Hero: `hero`.
- Use `gsap.context()` and clean up. Register ScrollTrigger once.
- Lenis drives GSAP ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)` + GSAP ticker).
- `prefers-reduced-motion` or admin "Reduce motion" setting: no parallax, no movement, only 0.2s fades, Lenis off.

**Micro-animation catalog**
| Element | Animation |
|---|---|
| Primary button | hover: brightness up, lift 1px; press: scale 0.97 |
| Text link arrow | arrow icon moves 4px right on hover |
| Card | lift 4px + shadow-2, image zoom 1.04 |
| Nav on scroll | blur + separator fade in (0.2s) |
| Mega menu | fade + translateY 8px→0, columns stagger 0.04 |
| Theme toggle | sun/moon rotate 90° with crossfade; page color transition 0.3s |
| Heart | scale 0.8→1.2→1 (spring) + 6 small dots burst |
| Stars | each star scales 1→1.25→1 with stagger as filled |
| Seat | scale 0.9→1 spring on select; price total rolls (number tween) |
| Segmented control | thumb slides with `emphasized` ease |
| Toggle | thumb slides, track color cross-fades |
| Accordion (itinerary) | height auto animate + chevron rotate 180° |
| Form error | 2-step horizontal shake (±4px), error text fades in |
| Success check | SVG stroke draw 0.5s |
| Counters | count up when 85% visible |
| Skeleton | opacity pulse 0.5↔1, 1.4s (no gradient shimmer) |
| Page change | fade-out 0.15s, fade-in + 8px up 0.3s |
| Notification bell | small ring wiggle on new notification |
| FAB buttons | scale-in after scroll threshold |

---

## 9. Theme behavior

- Default `system`. Store choice in `localStorage` and cookie (to avoid flash). Set `data-theme` on `<html>` before first paint using an inline script.
- Smooth theme switch: `transition: background-color .3s, color .3s, border-color .3s` on body and surfaces.
- Logo: use `logo.light` on light theme and `logo.dark` on dark theme from `brand.config.ts`.
- Images: slightly dim (`brightness(0.92)`) in dark theme for comfort. No pure white blocks in dark theme.
- Meta `theme-color`: `#FFFFFF` light, `#000000` dark.

---

## 10. Imagery and content style

- Photos are bright, real, people-and-place focused. Use `next/image`, `sizes`, `priority` only for hero image.
- Aspect ratios: card 4:3, gallery 3:2, hero 16:9 (mobile crop 4:5).
- Always write descriptive alt text (include trip + place).
- Copy tone: short, friendly, confident. Sentence case for headings ("Plan your next adventure"), not Title Case Everywhere.
- Prices format: `₹12,500`. Dates: `12 Jan 2027`. Duration: `3 days · 2 nights`.

---

## 11. Accessibility checklist

- Contrast AA for text and controls in both themes.
- Focus ring visible everywhere; logical tab order; Esc closes overlays; focus trapped in modals/sheets.
- Touch target ≥ 44×44.
- Do not use color alone for status (add icon or text).
- Forms: labels linked to inputs, errors announced with `aria-live="polite"`.
- Respect reduced motion and text zoom up to 200%.

---

## 12. Responsive rules

| Area | Mobile | Tablet | Desktop |
|---|---|---|---|
| Nav | hamburger sheet | hamburger or compact | full nav + mega menu |
| Trip grid | 1 col (or 2 compact) | 2 col | 3–4 col |
| Hero strip | horizontal snap scroll | 3 visible | 4 visible |
| Booking | bottom sheet + sticky bar | side card | sticky side card |
| Admin sidebar | drawer / bottom tabs | collapsed icons | full |
| Tables | stacked cards | scroll table | full table |
| Settings | push navigation | two-pane | two-pane |

Test widths: 360, 390, 768, 1024, 1280, 1536.

---

## 13. Do and don't

**Do:** use tokens, keep one accent, use white space, show real content, keep animations short, support both themes.

**Don't:** use multiple gradients, neon colors, heavy borders, many font weights, bouncy motion everywhere, more than one primary button per view, icons from other libraries, hard-coded colors or logo paths.
