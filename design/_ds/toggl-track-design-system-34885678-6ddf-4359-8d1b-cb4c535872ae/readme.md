# Toggl Track — Design System

A design system for **Toggl Track 2.0**, the time-tracking product from Toggl. This package captures the brand's visual foundations (color, type, spacing, motion), reusable React UI primitives, and high-fidelity recreations of the Track product surfaces, so agents can produce on-brand interfaces and marketing assets.

> **Status:** v1, built from public brand sources (see below). No private codebase or Figma was provided, so component internals are faithful cosmetic recreations rather than 1:1 production code.

---

## Sources

This system was assembled from publicly available Toggl material. The reader is **not** assumed to have access — links are recorded for provenance and future iteration.

- **Marketing site:** https://toggl.com/ (Toggl Track product pages)
- **Media kit / brand assets:** https://toggl.com/track/media-toolkit/ — official logos (horizontal, stacked, icon), product screens, color usage notes (pink / dark-purple / peach / yellow).
- **Web app (referenced from memory + marketing screens):** https://track.toggl.com/timer
- **Project-color palette:** the canonical Toggl Track project-dot colors (blue/purple/pink/orange/green/…), reproduced in `tokens/colors.css`.

Logos and brand icons were extracted directly from the media-kit page as SVG and saved under `assets/`.

---

## Company & product context

**Toggl** is a bootstrapped, fully-remote company (120+ people, 30+ countries) that makes a small family of work-management tools. The three products share the round, friendly "Toggl" wordmark but each has its own product mark:

| Product | What it is |
| --- | --- |
| **Toggl Track** *(this system)* | Time tracking & reporting. Web, desktop (Mac/Win), mobile (iOS/Android), browser extensions. Free-forever tier + paid plans. |
| Toggl Plan | Team & project planning (timelines, boards). |
| Toggl Work | Expense management. |

**Toggl Track** in one line: *the time tracker that's easy enough that people actually use it.* It removes the tedious parts of time tracking (one-click timers, automatic tracking, reminders, calendar mode), then turns that data into reports for billing, profitability, payroll and team planning. It integrates with 100+ tools and syncs across every platform.

**Audience:** freelancers and consultants who bill by the hour, agencies, and teams/managers who need project profitability and timesheet data — pitched as the *non-surveillance* alternative to employee-monitoring tools ("time tracking, not spying").

---

## CONTENT FUNDAMENTALS

How Toggl Track writes.

- **Voice:** warm, plain-spoken, lightly witty. Confident but never corporate. It sounds like a helpful colleague, not a vendor.
- **Person:** speaks to **you** ("track time *your* way", "discover a better way of working"). Refers to the company as **we** ("we integrate with 100+ apps", "we are a bootstrapped, fully remote company"). Second-person + first-person-plural.
- **Tense / mood:** active and imperative for actions ("Start a timer", "Book a demo", "Sign up for free"). Present tense for benefits ("Toggl Track *gives* you insights").
- **Casing:** **Sentence case everywhere** — headings, buttons, nav, menu items. Title Case appears only in proper product names (*Toggl Track*, *Reports*, *Timer*, *Calendar*). Never ALL-CAPS in body copy; small overline/eyebrow labels may be uppercase with wide tracking.
- **Sentence length:** short. Benefit-first. A punchy claim, then a clause of proof. e.g. *"Toggl Track ensures you never forget to track time with automatic tracking, reminders, and notifications."*
- **Numbers as proof:** specific figures carry trust — "100+ integrations", "160+ countries", "4.5 out of 5 stars", "30-day free trial", "No credit card required". Use real, concrete numbers; never vague ("lots of").
- **Reassurance close:** CTAs are routinely softened with risk-removers — *"Free forever."*, *"No credit card required."*, *"Cancel anytime."*
- **Anti-jargon:** avoids surveillance/monitoring language deliberately. Frames tracking as empowering the worker, not policing them.
- **In-product microcopy:** friendly and direct. The timer's empty state literally asks *"What are you working on?"* Buttons are verbs: *Start*, *Stop*, *Continue*, *Save*, *Add time entry*. Empty states encourage rather than scold.
- **Emoji:** essentially **not** used in product UI or marketing headlines. The brand expresses playfulness through *illustration and color*, not emoji. (Occasional emoji may appear in blog/social, never in the app chrome.) **Do not** sprinkle emoji into Track interfaces.

Example headline + sub pattern:
> **Track time. Get insights. Bill accurately.**
> Toggl Track removes the most tedious parts of time tracking so you can focus on the work that matters. Free forever — no credit card required.

---

## VISUAL FOUNDATIONS

The Toggl look is **friendly, rounded, high-contrast and playful** — bold flat color, generous roundness, and hand-drawn-feeling illustration, kept clean and uncluttered.

### Color
- **Signature dark:** deep plum **`#2C1338`** (`--plum-900`). Anchors the brand — logo background, dark hero sections, footers.
- **Primary accent:** pink/magenta **`#E57CD8`** (`--pink-500`). The "Toggl pink." Primary buttons, the running timer, highlights, the stopwatch mark. Hover goes *darker* (`--pink-600`), not lighter.
- **Warm accents:** yellow **`#FFDE91`** and peach **`#FCC8A6`** — used for the wordmark on dark backgrounds, illustration fills, and accent shapes. They keep the dark plum from feeling cold.
- **Neutrals** are subtly **plum-tinted warm grays** (not pure neutral) — backgrounds read as a soft off-white/lilac (`--gray-50 #F8F6FA`) rather than stark white.
- **Project palette:** a fixed set of 14 saturated colors (`--project-1…14`) used for project/client dots and chart series — this color-coding is core to the product's visual identity.
- **Vibe:** flat, saturated, optimistic. **Avoid** gradients as a primary device (especially blue→purple SaaS gradients); brand uses solid fills. Color is applied in confident large blocks.

### Typography
- Display & UI share one friendly **geometric sans** (brand: *GT Walsheim Pro*; substituted here with **Plus Jakarta Sans** — see `tokens/fonts.css`). Headlines are **bold/extrabold (700–800)**, tight tracking, often very large.
- The **wordmark** itself is an ultra-rounded custom display face — don't recreate it with body type; use the logo asset.
- **Durations / timer digits** use a monospaced tabular face (substituted: **JetBrains Mono**) so figures don't jitter as the clock runs.
- Body copy: regular/medium weight, `1.5` line height, generous size (16px base).

### Shape, radius & cards
- **Generously rounded.** Buttons and tags are **pills** (`--radius-pill`). Cards and inputs use 8–16px radii. The app icon is a **squircle** (~23% radius).
- **Cards:** white surface, hair-thin low-contrast border *or* a soft shadow (rarely both heavily). Plum-tinted shadows (`--shadow-sm/md`), never harsh black. Rounded `--radius-lg`/`xl`. Marketing cards go larger (`--radius-2xl`) and may sit on color blocks.
- **Borders:** thin (1px), low-contrast warm gray. Used to delineate rows (time entries) and inputs.

### Elevation & shadows
- Soft, **plum-tinted** shadows for floating UI (dropdowns, popovers, modals, the project picker). Low spread, gentle. Resting cards are nearly flat; elevation appears on overlay/hover.

### Motion
- Quick and **ease-out** (`cubic-bezier(0.22,1,0.36,1)`), ~120–260ms. Friendly, not springy — **no bounce** on functional controls. Fades + small translate/scale for menus and toasts. The running timer animates a subtle pulse on the stop button. Marketing illustrations may use looser, playful easing; product UI stays crisp.
- Respect `prefers-reduced-motion`.

### States
- **Hover:** primary (pink) darkens to `--pink-600`; neutral/ghost controls get a `--surface-hover` gray wash. Links underline or shift to `--text-primary`.
- **Pressed:** slightly darker still (`--pink-700`) and/or a 1–2px nudge; no dramatic scale.
- **Focus:** a 3px soft-pink ring (`--shadow-focus`) — visible and on-brand.
- **Disabled:** reduced opacity / gray fill, `--text-disabled`.

### Layout
- Roomy, grid-aligned, lots of whitespace. App uses a **fixed left sidebar** (`--sidebar-width 240px`) + a **fixed top bar** (`--topbar-height 64px`) with the timer entry; content scrolls beneath. Marketing uses a centered max-width container (`--container-max 1200px`) with full-bleed colored section bands.
- **Transparency / blur:** used sparingly — occasional translucent overlay behind modals (plum at low alpha). Not a glassmorphism brand.

### Imagery & illustration
- **Illustration-led, not photo-led.** Custom flat illustrations and simple geometric shapes (circles, the stopwatch motif, sparkles) carry the playfulness. Imagery skews **warm and bright**. Product screenshots are shown clean, often tilted or in soft device frames on color backgrounds. No heavy grain, no moody photography.

---

## ICONOGRAPHY

- **Style:** simple, **rounded line icons** with consistent stroke weight and round caps/joins — matching the friendly geometric tone. UI icons are monochrome, inheriting text color (`currentColor`); brand spot-icons (sparkle, check-in-circle, quote) are filled in brand pink.
- **System used here:** Toggl's own product icon set is proprietary. For UI glyphs this system standardizes on **[Lucide](https://lucide.dev)** (rounded line icons, 2px stroke) loaded from CDN — the closest free match to Toggl's in-app icon language. **This is a substitution; flag it** if exact parity with Toggl's proprietary set is required.
- **Brand spot icons** extracted from Toggl's own assets live in `assets/icons/` (`sparkle.svg`, `check-circle.svg`, `quote.svg`) — use these real assets rather than redrawing.
- **Logos** (`assets/logos/`): `track-icon.svg` (the squircle app icon — plum bg, pink stopwatch) and `toggl-wordmark.svg` (the parent "toggl" wordmark). Never redraw the wordmark; always use the asset.
- **Emoji / unicode as icons:** **no.** The brand does not use emoji or unicode dingbats as iconography in product or marketing chrome.
- **Sizing:** 16 / 20 / 24px in UI; stroke ~1.75–2px. Keep icons optically aligned with text baselines.

---

## Index / manifest

Root files:
- `styles.css` — global entry point (@import manifest only). **Consumers link this.**
- `readme.md` — this guide.
- `SKILL.md` — Agent-Skills wrapper so this system can be used in Claude Code.
- `tokens/` — `fonts.css`, `colors.css`, `typography.css`, `spacing.css`, `effects.css`.
- `assets/` — `logos/` (track-icon, toggl-wordmark), `icons/` (sparkle, check-circle, quote).
- `guidelines/` — foundation specimen cards (color, type, spacing, brand) shown in the Design System tab.
- `components/` — reusable React primitives (see below).
- `ui_kits/track-web/` — high-fidelity recreation of the Toggl Track web app.

**Components** (under `components/`, namespace `window.TogglTrackDesignSystem_348856`):
- `core/` — Button, IconButton, Tag, Badge, Avatar
- `forms/` — Input, Select, Checkbox, Switch
- `data/` — Card, ProjectDot, TimeEntryRow, Timer
- `feedback/` — Toast, Tooltip, Dialog *(see directory for the authored set)*

**UI kits:**
- `ui_kits/track-web/` — Timer, Reports, Calendar, Projects screens + an interactive `index.html`.

---

*Built from public brand sources. Swap in licensed GT Walsheim font files and Toggl's proprietary icon set for production-grade fidelity.*
