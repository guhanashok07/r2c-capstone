# Paper2Code prototype: design system input spec

**What this is.** A complete list of the design-system elements the current R2C pre-alignment prototype uses. Anyone making a new design guide (a new visual style) for this feature set can fill it in. Each item gives the **current value**, so you can see what exists today, and a **Your value** column for the input we need.

**Source.** Prototype canvas "R2C 论文地图", artboard `Main.dc.html` (one interactive page, 1440 × 900 preview, fluid width).
**Version.** 2026-11-04.

**Values filled.** 2026-11-05. Colors are given as `light / dark`.

**How to fill it in**

1. Replace every `Your value` cell. Leave a cell empty to keep the current value.
2. Do not change the **meaning** of a token, only its look. Section 4 lists the meanings that must survive any restyle.
3. Respect the constraints in Section 9 (contrast, touch targets, phone width).
4. Return this file, plus any font files or logo assets, as uploads or links.

---

## 1. Scope: screens and states the guide must cover

| Area | Screens / states |
| --- | --- |
| Global shell | Top bar (brand, breadcrumb, "Questions for authors" button) · left sidebar (project list with nested steps) · center workspace with tabs · right Chat panel |
| Empty / loading | "Upload a paper" empty state · "Reading the PDF…" parsing state with skeleton lines |
| 1 · Review the paper | Paper brief (3 cells, incl. Verdict) · Contributions (text) · Module strip · Premises · Claims list with evidence-strength meter |
| 2 · Set the scope | Presets · claim status strip (In scope / Out of scope) · module tiles with tri-state checkboxes · module details · parts list (with locked parts) · sticky scope bar |
| 3 · Generate the code | Pre-run alignment card (provisional and confirmed states) · 4 summary tiers · stacked status bar · gap rows · setup-difference mini table · expected-variation chart · conclusion (checklist + 5-step slider) · Generate modules step list · "New gap found" card · Integrate and test placeholder |
| Alignment log | Settings list (high / lower impact) with actions · setup-differences table · history with Revert |
| Overlays | Setting detail modal · Change-value modal (radio options, custom field) · Questions-for-authors drawer · toast with Undo |
| Chat | Messages (assistant / user) · suggestion chips · composer · inline proposal cards (open / applied / dismissed) |

---

## 2. Foundations: color

### 2.1 Neutrals and surfaces

| Token | Role | Current | Your value |
| --- | --- | --- | --- |
| `ink` | Primary text, borders, primary button fill, selected-value fill | `#0B0B0B` | `#0B0B0C` / `#EDEDEE` |
| `surface` | Cards, inputs, modals | `#FFFFFF` | `#FFFFFF` / `#161617` |
| `bg-app` | App background, read-only panels | `#F3F3F1` | App `#FAFAFA` / `#111112`; read-only panels `#F2F2F3` / `#1D1D1F` |
| `bg-subtle` | Evidence column, alt rows | `#FAFAF8` | `#FAFAFA` / `#111112` |
| `track` | Segmented-control track, tab backgrounds | `#E3E3E0` | `#F2F2F3` / `#1D1D1F` with a 1px `#EBEBEC` border |
| `text-2` | Secondary text | `#3D3D3D` | `#2D2D32` / `#C8C8CC` |
| `text-3` | Captions, meta text | `#5F5F5F` | `#6A6A70` / `#8E8E94` |
| `text-body-strong` | Dense body text | `#262626` | `#2D2D32` / `#C8C8CC` |
| `disabled` | Disabled text and borders | `#8A8A8A` / `#BDBDBD` | Text `#A0A0A6` / `#5F5F65`; border `#EBEBEC` / `#232325` |
| `border` | Default divider | `#D4D4D4` | `#DADADC` / `#313134` |
| `border-soft` | Row dividers | `#E3E3E3` / `#EBEBEB` | `#EBEBEC` / `#232325` |

### 2.2 Brand and interaction accents

| Token | Role | Current | Your value |
| --- | --- | --- | --- |
| `accent` | "Needs your attention" badges and counts; main-contribution highlight | `#C6FF3D` (lime) | Attention: ochre `#8C5C08` text on `#F7EFDC` / `#E0B05A` on `#2A2213`. Main contribution: `#F6EBF3` / `#2B1A27` with a 2px plum left bar. |
| `current-bg` | "You are here / looking at this" background | `#F5FFE6` (pale lime) | `#F6EBF3` / `#2B1A27` (pale plum) |
| `link` / `link-hover` | Text links; "hot" sidebar status | `#3D7300` / `#2E5700` | `#7A2E6B` / `#5E2252` (dark mode: `#E3A6D4` / `#F0C6E5`) |

### 2.3 Semantic: impact scale (how much a gap can move results)

| Token | Current | Your value |
| --- | --- | --- |
| `impact-high` | `#F08C4B` (orange) | `#B4531F` / `#F0A070`; tag text `#9A4614` on `#FBE9DD` |
| `impact-medium` | `#F2C94C` (amber) | `#B08A2E` / `#D9B45A`; tag text `#8C5C08` on `#F7EFDC` |
| `impact-low` | `#E3E3E3` (gray) | `#8E8E94` / `#7A7C82`; tag text `#5A5C62` on `#EFEFF0` |
| `impact-info` / `same` | neutral outline | 1px `#DADADC` outline, `#6A6A70` text |

### 2.4 Semantic: status and results

| Token | Role | Current | Your value |
| --- | --- | --- | --- |
| `success` | Confirmed / author reply / "Yes" | `#3BB273`, light `#C8F7D6`, bg `#EAF7EF` | `#2D6A44`, bg `#E7F1EA` / `#8CC49C`, bg `#16241A` |
| `warning-text` | "Contradictory" status text | `#9A3412` | `#A3392F` / `#EC8F84` |
| `risk-bg` | Risk callouts, "AI guess" tag | `#FFF4EC` with `#C2571A` / `#8A3A0E` | `#F7EFDC` with `#8C5C08` text and a dashed `#8C5C08` border / `#2A2213` with `#E0B05A` |
| `danger` | Low end of the "How close" slider | `#E5484D` | `#A3392F` / `#EC8F84` |
| `selection-row` | Highlighted row | `#F6F5FF` | `#F6EBF3` / `#2B1A27` |

### 2.5 Data visualization

| Token | Role | Current | Your value |
| --- | --- | --- | --- |
| `viz-band` | Expected-variation band (faithful run) | `#CFC8FF` | `#E9D3E3` / `#4A2A42`, edges `#9E5A8C` |
| `viz-band-wide` | Wider, uncertain band (hatched) | `#ECE9FF` + dashed `#9A8FE0` | `#F6EBF3` / `#2B1A27` + dashed `#9E5A8C` |
| `viz-stated` / `viz-low` / `viz-high` | Stacked bar: stated / unclear-low / unclear-high | `#D4D4D4` / `#F6E2A6` / `#F08C4B` | `#8E8E94` / `#B08A2E` / `#B4531F` (dark: `#7A7C82` / `#D9B45A` / `#F0A070`) |
| `viz-slider` | 5-level "How close" gradient | red → orange → amber → green | Five steps: `#A3392F` → `#B4531F` → `#B08A2E` → `#4F8A5E` → `#2D6A44` |

---

## 3. Foundations: type, space, shape, motion

### 3.1 Typefaces

| Token | Role | Current | Your value |
| --- | --- | --- | --- |
| `font-sans` | All UI text, headings | Archivo 400–900 (Google Fonts) | Geist 400–600 (Google Fonts) |
| `font-mono` | Captions (uppercase labels), IDs (C1, P2, 01), numbers, file paths | JetBrains Mono 400–500 | Geist Mono 400–600 (Google Fonts) |

### 3.2 Type scale (roles in use)

| Role | Current | Your value |
| --- | --- | --- |
| Page title (h1) | 40px / 900 / −0.04em | 36px / 600 / −0.02em |
| Section title (h2) | 22–26px / 900 | 24px / 600 |
| Big stat (headline number, tier count) | 26–30px / 900 mono | 28px / 500 mono |
| Card title | 16–17px / 800 | 16px / 600 |
| Body | 13–14px / 400–500, line-height 1.5–1.65 | 14px / 400, line-height 1.55 |
| Small body / meta | 12–12.5px | 12.5px / 500 |
| Caption (uppercase label) | 11px mono, +0.08em, uppercase | 11px / 500 mono, +0.06em, uppercase |
| Tag / badge text | 10.5–11px / 700–800 | 11px / 600 |

*Note: the prototype uses about 20 distinct font sizes. A new guide should define a tighter scale (about 6–8 steps) and map these roles onto it.* **Your value: 8 sizes (36, 28, 24, 18, 16, 14, 12.5, 11) and 3 weights (400, 500, 600). 18px is used for stage and section headings.**

### 3.3 Spacing, shape, elevation, motion

| Token | Current | Your value |
| --- | --- | --- |
| Spacing scale | 2 · 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 28px | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64px (2px only inside tags) |
| Corner radius | 0 everywhere (square); circles only for dots, slider knob and round icon badges | 4px tags and checkboxes · 8px buttons, inputs, cards · 14px modals and drawers · full circle for pills, dots, knob |
| Border widths | 1px default · 1.5px cards and emphasis · 2px selected, modals, checkboxes · dashed for "partial / uncertain / not chosen" | Same, except modals use a shadow instead of a 2px border |
| Elevation | Flat; shadow only on toast (`0 6px 20px rgba(0,0,0,.25)`) and slider knob | Flat cards; `0 1px 2px rgba(11,11,12,.04)` for inputs and knob; `0 10px 30px rgba(11,11,12,.08)` for toast, menus, modal, drawer |
| Motion | Opacity 0.15s (dimming), transform 0.15s, slider 0.25s; respects `prefers-reduced-motion` | 0.12s hover and dimming · 0.18s transforms · 0.26s slider, drawer, modal; respects `prefers-reduced-motion` |

### 3.4 Layout

| Item | Current | Your value |
| --- | --- | --- |
| Desktop frame | 1440px, fluid | Keep |
| Columns | Sidebar ~260px · center flexible · Chat ~340px | Sidebar 248px · center flexible · Chat 340px minimum |
| Content max width | ~1080px | 1080px |
| Breakpoint | 980px: sidebar and chat stack, grids collapse to 1–2 columns | Keep |
| Phone gutter | 16px | Keep |

### 3.5 Iconography

| Item | Current | Your value |
| --- | --- | --- |
| Style | Inline stroke SVG, 10–16px, stroke 1.5–2.8, square ends | Stroke SVG, 16px (14px in tags), 1.5px stroke, round ends |
| Set in use | plus, chevron, arrow-right, lock, pencil (edit), send, check, dash (mixed), cursor | Keep, plus clock, alert (!), info (i) |
| No emoji | Required | — |

---

## 4. State semantics (meaning must be preserved)

These come from the project's state rules (`claude/r2c-ui-state-rules.md`). Restyle the look, but keep three clearly different levels, and give each one a cue that doesn't rely on color alone.

| Meaning | Where it appears | Current look | Non-color cue | Your look |
| --- | --- | --- | --- | --- |
| **Selected a value** (highest strength) | Checkboxes, segmented choices, chips "on", presets | `ink` fill + white text + ✓ | ✓ / filled box | Keep |
| **Partially selected** | Module checkbox when only some parts are ticked | `ink` fill + white dash | dash glyph | Keep |
| **Current location / looking at** | Active tab, sidebar current step, open module tile, traced claim | `current-bg` + 2px `ink` frame + bold (sidebar: no frame) | frame + weight | Pale plum + 2px plum frame + weight 600 (sidebar and tabs: 2px plum bar instead of a frame) |
| **Needs your attention** | "To do" counts, "Needs your review" | `accent` small badge | text label | Ochre badge (`#8C5C08` on `#F7EFDC`) with the text label |
| **Hover** | Any clickable | light gray `bg-app` | cursor / underline | `#F2F2F3` |
| **Read-only** | Paper brief, contribution text, module strip | `bg-app`, no frame | absence of frame | `#F2F2F3`, no frame |
| **Disabled / locked** | Locked part, locked tab | gray border / 50% opacity + lock icon + reason | lock icon + reason text | Gray text `#A0A0A6` + lock icon; reason text in `#6A6A70`; no opacity change |
| **Primary action** | Confirm, Apply, Upload | `ink` filled standalone button | shape and position | Keep, 8px radius, one per screen |
| **Not in scope / not chosen** | Out-of-scope claim, unbuilt module | dashed gray border; hatched tile | dashed / hatch pattern | Keep, border `#DADADC` |

---

## 5. Tag families (each needs a distinct, legible style)

All tags: 20px tall, 4px radius, 11px / 600. "Solid" = ink fill. "Soft" = pale color with dark text of the same color. Dashed always means not settled.

| Family | Values | Current | Your value |
| --- | --- | --- | --- |
| **Origin of a module** | New · Core / New · Supporting / Modified / Reused | black+lime / lime / dashed outline / gray | Solid / soft plum / dashed outline / soft gray |
| **Premise support** | Shown in this paper / Cited from prior work / Shown once (one example only) | solid black / outline / orange | Solid / outline / soft ochre |
| **Value state** | Temporary / R2C value / Your choice / Your value / Accepted / Confirmed | gray / gray / black / black / outline / green | Dashed gray / soft gray / solid / solid + pencil icon / outline + ✓ / soft green + ✓ |
| **Value source** | From the paper / From cited work / Common practice / AI guess / Author reply | solid outline / gray outline / dashed / orange dashed / green | Keep, with AI guess as dashed ochre on `#F7EFDC` |
| **Impact** | High / Mid / Low / Same / Info | orange / amber / gray / outline | Section 2.3 colors, plus 3 / 2 / 1 small bars as the non-color cue |
| **Phase** | Paper map / Pre-run / While coding / Author reply | gray pill with border | Keep |
| **Gap status** | Not stated / Partly stated / Contradictory / Differs by table | plain text; Contradictory in warning color | Keep, Contradictory adds a "!" |
| **Question status** | Drafted / Sent · awaiting reply / Answered · applied | text chip | Dashed outline / soft ochre + clock icon / soft green + ✓ |
| **Claim scope** | In scope / Out of scope · needs M# | solid chip with ✓ / dashed gray | Keep |
| **Evidence strength** | Strong / Moderate / Mixed / Thin | 3-segment meter | Keep (see Section 7) |
| **Confidence (R2C can build alone)** | High / Medium | black fill / outline | Keep |

---

## 6. Components

For each one, give the look for every listed variant and state.

**Rules for every component unless noted:** hover = `#F2F2F3` background · focus = 2px plum ring · disabled = Section 4 · radius 8px.

| Component | Variants / states needed | Current spec (summary) | Your input |
| --- | --- | --- | --- |
| Button · primary | default, hover, disabled | ink fill, white 14px/700, min-height 44px, padding 0 18px | 14px / 600; hover `#2D2D32`; disabled `#F2F2F3` fill with gray text |
| Button · ghost / secondary | default, hover | white, 1px ink border, 40px, 13px/600 | Secondary: 1px `#DADADC` border, 13px / 500. Ghost: no border. |
| Link button | default, hover | 12.5px/700 underlined, offset 3px | 12.5px / 600 plum; hover darker plum |
| Icon button (close ×) | default, hover | 40×40, 1px gray border | No border |
| Chip / toggle chip | default, on, hover, ask-variant | 36px, 1px ink border, 12px; on = ink fill | 32px pill, 1px `#DADADC` border; ask = dashed ochre |
| Segmented control | default, hover, selected (✓) | gray track, ink selected | Selected = white segment with shadow, weight 600, ✓ |
| Tabs (top workspace) | default, current, disabled (locked), with count badge | underline 2px, 13px/600 | Current = 2px plum underline; count = ochre badge |
| Checkbox (tri-state) | off, on, mixed, hover, disabled, focus | 22px square, 2px ink border | 20px, 4px radius, 1.5px border, 44px tap area |
| Radio option card | default, selected | bordered card with title, value, description | Selected = 2px ink border |
| Text input / textarea | default, focus, placeholder | 1px border, 40px | Border `#DADADC`; focus = plum ring |
| Card | default, provisional (dashed), confirmed/collapsed | white, 1.5px ink border; header, body, footer | 1px `#EBEBEC` border; provisional = 1.5px dashed ochre; confirmed = one line with a green ✓ |
| Module tile | default, hover, current, not-built (hatch), with checkbox bar | grid cell; current = pale lime + frame + 5px bottom bar | Current = pale plum + plum frame; not built = hatch + dashed border |
| Claim row | default, traced/selected | two columns: claim and evidence | Traced = `selection-row` |
| Premise card | default, lit, dimmed | small card with tag | Lit = plum frame; dimmed = 40% opacity |
| Summary tier (stat cell) | default, action (accent) | label, big number, description, "See →" | Action = pale ochre background |
| Gap row | default, with question, actions | number, name, status, value + tag + source, actions | Keep; question block on `#F2F2F3` |
| Data table | header, row, matched/same row, scroll on small screens | `.dtab` | 40px rows, numbers in mono; matched row = green "=" |
| Sidebar project item | collapsed, expanded, current paper, status color (hot / running / done) | title + status line + chevron | Status dot: plum hot, ochre running, green done |
| Sidebar step | step (numbered), sub-step (indented), record (Alignment log), current | 32–36px rows | 32px rows; current = pale plum + plum bar |
| Top bar | brand, breadcrumb, questions button with count | | 48px, `#FAFAFA`, bottom border; questions = secondary button + ochre count |
| Scope bar (sticky footer) | items + primary action, confirmed state | top border 1.5px ink | 1px `#DADADC` top border + shadow; confirmed = green ✓ |
| Modal | header, body, footer | 560px max, 2px ink border, scrim | 14px radius, shadow instead of border |
| Drawer (right) | header, list items, footer actions | 480px, 2px left border | Shadow instead of border |
| Toast | message, Undo, Dismiss | ink bg, white 13px, bottom center | Keep, 8px radius |
| Chat message | assistant, user | 13.5px, line-height 1.65 | 14px, line-height 1.6; user message in a gray bubble |
| Chat proposal card | open, applied, dismissed | 1.5px ink border | 1.5px `#DADADC`; applied = green ✓; dismissed = dashed |
| Suggestion chip (chat) | default, hover | | 32px pill, 1px `#EBEBEC` border |
| Badge / count | accent, pending (gray), done (green) | 11px/700 | 11px / 600 pill: ochre / gray / green |
| Empty state | title, text, primary action | 40px title | 24px title |
| Skeleton loader | 3 lines | gray bars | `#F2F2F3` bars |
| Step list (Generate modules) | queued, running, done | numbered rows with status | Running = plum spinner; done = green ✓ |
| "New gap" alert card | default | ink border, badge, actions | 1.5px ochre border |

---

## 7. Data visualization components

| Component | Needs | Your input |
| --- | --- | --- |
| Stacked status bar | 3 segment colors + legend swatches | Section 2.5 colors with 2px gaps between segments |
| Expected-variation axis | axis line, ticks, labels, paper marker, solid band, hatched wide band | Axis `#DADADC`, mono 11px labels, paper marker in ink, bands from 2.5 |
| 5-step "How close" slider | track gradient or steps, knob, tick marks, active label | 5 separate steps (not a gradient), white round knob, active label bold |
| Evidence-strength meter | 3 segments: filled / empty | Filled ink, empty `#DADADC` |
| "Can it run?" indicator | dot or glyph + "Yes" label | Green dot + ✓ + "Yes" | 

---

## 8. Brand and content

| Item | Current | Your input |
| --- | --- | --- |
| Product name / wordmark | "Paper2Code", Archivo 900, 20px, text only | To be confirmed: "Paper2Code" or "R2C Studio" |
| Favicon / app icon | none | To be confirmed |
| Tone of UI copy | Short, plain, sentence case; English | Keep |
| Language(s) | English UI | Keep |

--- 

## 9. Constraints any new guide must meet

- **Contrast:** text at least 4.5:1 (3:1 at 24px and up); UI component states at least 3:1 against their surroundings. Pale backgrounds such as `current-bg` can't carry a state alone; pair them with a frame, weight or glyph. **Met.** Lowest text pair: 4.8:1. Disabled text is exempt.
- **No color-only meaning:** every state and tag family needs a second cue (text, glyph, pattern or border style). **Met.**
- **Touch targets:** at least 44px for primary controls. **Met.**
- **Responsive:** works at phone width; sidebar and chat stack; wide tables scroll inside a box. **Met.**
- **Fonts:** must be available from Google Fonts or supplied as files (woff2). **Met.** Geist and Geist Mono are on Google Fonts.
- **Icons:** stroke SVG, no emoji. **Met.**
- **Density:** the screens are information-dense, so the type scale has to stay legible from 11px upward. **Met.**

---

## 10. Deliverables checklist (what to send back)

- [x] Color tokens (Sections 2.1–2.5) with hex values
- [x] Typeface choice and files or Google Fonts names
- [x] Type scale (about 6–8 steps) mapped to the roles in 3.2
- [x] Spacing scale, radius, border widths, elevation, motion (3.3)
- [x] Layout widths and breakpoint (3.4)
- [x] Icon set or style rules (3.5)
- [x] Look for each state meaning (Section 4)
- [x] Look for each tag family (Section 5)
- [x] Component specs with states (Section 6)
- [x] Data-viz styles (Section 7)
- [ ] Logo and wordmark assets (Section 8): pending the product name
- [ ] Optional: one reference screen (for example, Pre-run alignment) in the new style

---

## 11. Additional components

Used by the collaborative workspace and outputs beyond code. The rules in Section 6 apply.

| Component | Variants / states | Spec |
| --- | --- | --- |
| Avatar | initials, 24 / 32px | Full circle, initials 11px / 600 on `#F2F2F3` |
| Role tag | Owner / Editor / Viewer | Solid / outline / dashed |
| Person row | default | Avatar, name, role description, role tag |
| Branch chip | default, current | 28px pill with branch icon; current = ink fill + ✓ |
| Branched-quote block | default | 2px plum left bar on `#FAFAFA`, source line in mono |
| Evidence card | default | Mono label, measure title 16px / 600, value 28px mono, source tag, link to the run |
| Output card | dataset, experiment | Type icon, title, file name in mono |
| Continue-run banner | default | `#F6EBF3` background, one primary button |
