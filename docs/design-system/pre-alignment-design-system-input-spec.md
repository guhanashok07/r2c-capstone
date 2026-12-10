# Paper2Code prototype: design system input spec

**What this is.** A complete list of the design-system elements the current R2C pre-alignment prototype uses. Anyone making a new design guide (a new visual style) for this feature set can fill it in. Each item gives the **current value**, so you can see what exists today, and a **Your value** column for the input we need.

**Source.** Prototype canvas "R2C 论文地图", artboard `Main.dc.html` (one interactive page, 1440 × 900 preview, fluid width).
**Version.** 2026-11-04.

**How to fill it in**

1. Replace every `Your value` cell. Leave a cell empty to keep the current value.
2. Do not change the **meaning** of a token, only its look. Section 4 lists the meanings that must survive any restyle.
3. Respect the constraints in Section 9 (contrast, touch targets, phone width).
4. Return this file, plus any font files or logo assets, as uploads or links.

---



## 1. Scope: screens and states the guide must cover


| Area                  | Screens / states                                                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global shell          | Top bar (brand, breadcrumb, "Questions for authors" button) · left sidebar (project list with nested steps) · center workspace with tabs · right Chat panel                                                                                                                                        |
| Empty / loading       | "Upload a paper" empty state · "Reading the PDF…" parsing state with skeleton lines                                                                                                                                                                                                                |
| 1 · Review the paper  | Paper brief (3 cells, incl. Verdict) · Contributions (text) · Module strip · Premises · Claims list with evidence-strength meter                                                                                                                                                                   |
| 2 · Set the scope     | Presets · claim status strip (In scope / Out of scope) · module tiles with tri-state checkboxes · module details · parts list (with locked parts) · sticky scope bar                                                                                                                               |
| 3 · Generate the code | Pre-run alignment card (provisional and confirmed states) · 4 summary tiers · stacked status bar · gap rows · setup-difference mini table · expected-variation chart · conclusion (checklist + 5-step slider) · Generate modules step list · "New gap found" card · Integrate and test placeholder |
| Alignment log         | Settings list (high / lower impact) with actions · setup-differences table · history with Revert                                                                                                                                                                                                   |
| Overlays              | Setting detail modal · Change-value modal (radio options, custom field) · Questions-for-authors drawer · toast with Undo                                                                                                                                                                           |
| Chat                  | Messages (assistant / user) · suggestion chips · composer · inline proposal cards (open / applied / dismissed)                                                                                                                                                                                     |


---



## 2. Foundations: color



### 2.1 Neutrals and surfaces


| Token              | Role                                                            | Current               | Your value |
| ------------------ | --------------------------------------------------------------- | --------------------- | ---------- |
| `ink`              | Primary text, borders, primary button fill, selected-value fill | `#0B0B0B`             |            |
| `surface`          | Cards, inputs, modals                                           | `#FFFFFF`             |            |
| `bg-app`           | App background, read-only panels                                | `#F3F3F1`             |            |
| `bg-subtle`        | Evidence column, alt rows                                       | `#FAFAF8`             |            |
| `track`            | Segmented-control track, tab backgrounds                        | `#E3E3E0`             |            |
| `text-2`           | Secondary text                                                  | `#3D3D3D`             |            |
| `text-3`           | Captions, meta text                                             | `#5F5F5F`             |            |
| `text-body-strong` | Dense body text                                                 | `#262626`             |            |
| `disabled`         | Disabled text and borders                                       | `#8A8A8A` / `#BDBDBD` |            |
| `border`           | Default divider                                                 | `#D4D4D4`             |            |
| `border-soft`      | Row dividers                                                    | `#E3E3E3` / `#EBEBEB` |            |




### 2.2 Brand and interaction accents


| Token                 | Role                                                                  | Current               | Your value |
| --------------------- | --------------------------------------------------------------------- | --------------------- | ---------- |
| `accent`              | "Needs your attention" badges and counts; main-contribution highlight | `#C6FF3D` (lime)      |            |
| `current-bg`          | "You are here / looking at this" background                           | `#F5FFE6` (pale lime) |            |
| `link` / `link-hover` | Text links; "hot" sidebar status                                      | `#3D7300` / `#2E5700` |            |




### 2.3 Semantic: impact scale (how much a gap can move results)


| Token                  | Current            | Your value |
| ---------------------- | ------------------ | ---------- |
| `impact-high`          | `#F08C4B` (orange) |            |
| `impact-medium`        | `#F2C94C` (amber)  |            |
| `impact-low`           | `#E3E3E3` (gray)   |            |
| `impact-info` / `same` | neutral outline    |            |




### 2.4 Semantic: status and results


| Token           | Role                              | Current                                  | Your value |
| --------------- | --------------------------------- | ---------------------------------------- | ---------- |
| `success`       | Confirmed / author reply / "Yes"  | `#3BB273`, light `#C8F7D6`, bg `#EAF7EF` |            |
| `warning-text`  | "Contradictory" status text       | `#9A3412`                                |            |
| `risk-bg`       | Risk callouts, "AI guess" tag     | `#FFF4EC` with `#C2571A` / `#8A3A0E`     |            |
| `danger`        | Low end of the "How close" slider | `#E5484D`                                |            |
| `selection-row` | Highlighted row                   | `#F6F5FF`                                |            |




### 2.5 Data visualization


| Token                                 | Role                                             | Current                           | Your value |
| ------------------------------------- | ------------------------------------------------ | --------------------------------- | ---------- |
| `viz-band`                            | Expected-variation band (faithful run)           | `#CFC8FF`                         |            |
| `viz-band-wide`                       | Wider, uncertain band (hatched)                  | `#ECE9FF` + dashed `#9A8FE0`      |            |
| `viz-stated` / `viz-low` / `viz-high` | Stacked bar: stated / unclear-low / unclear-high | `#D4D4D4` / `#F6E2A6` / `#F08C4B` |            |
| `viz-slider`                          | 5-level "How close" gradient                     | red → orange → amber → green      |            |


---



## 3. Foundations: type, space, shape, motion



### 3.1 Typefaces


| Token       | Role                                                               | Current                        | Your value |
| ----------- | ------------------------------------------------------------------ | ------------------------------ | ---------- |
| `font-sans` | All UI text, headings                                              | Archivo 400–900 (Google Fonts) |            |
| `font-mono` | Captions (uppercase labels), IDs (C1, P2, 01), numbers, file paths | JetBrains Mono 400–500         |            |




### 3.2 Type scale (roles in use)


| Role                                   | Current                                 | Your value |
| -------------------------------------- | --------------------------------------- | ---------- |
| Page title (h1)                        | 40px / 900 / −0.04em                    |            |
| Section title (h2)                     | 22–26px / 900                           |            |
| Big stat (headline number, tier count) | 26–30px / 900 mono                      |            |
| Card title                             | 16–17px / 800                           |            |
| Body                                   | 13–14px / 400–500, line-height 1.5–1.65 |            |
| Small body / meta                      | 12–12.5px                               |            |
| Caption (uppercase label)              | 11px mono, +0.08em, uppercase           |            |
| Tag / badge text                       | 10.5–11px / 700–800                     |            |


*Note: the prototype uses about 20 distinct font sizes. A new guide should define a tighter scale (about 6–8 steps) and map these roles onto it.*

### 3.3 Spacing, shape, elevation, motion


| Token         | Current                                                                                                                   | Your value |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Spacing scale | 2 · 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 28px                                                                             |            |
| Corner radius | 0 everywhere (square); circles only for dots, slider knob and round icon badges                                           |            |
| Border widths | 1px default · 1.5px cards and emphasis · 2px selected, modals, checkboxes · dashed for "partial / uncertain / not chosen" |            |
| Elevation     | Flat; shadow only on toast (`0 6px 20px rgba(0,0,0,.25)`) and slider knob                                                 |            |
| Motion        | Opacity 0.15s (dimming), transform 0.15s, slider 0.25s; respects `prefers-reduced-motion`                                 |            |




### 3.4 Layout


| Item              | Current                                                      | Your value |
| ----------------- | ------------------------------------------------------------ | ---------- |
| Desktop frame     | 1440px, fluid                                                |            |
| Columns           | Sidebar ~260px · center flexible · Chat ~340px               |            |
| Content max width | ~1080px                                                      |            |
| Breakpoint        | 980px: sidebar and chat stack, grids collapse to 1–2 columns |            |
| Phone gutter      | 16px                                                         |            |




### 3.5 Iconography


| Item       | Current                                                                            | Your value |
| ---------- | ---------------------------------------------------------------------------------- | ---------- |
| Style      | Inline stroke SVG, 10–16px, stroke 1.5–2.8, square ends                            |            |
| Set in use | plus, chevron, arrow-right, lock, pencil (edit), send, check, dash (mixed), cursor |            |
| No emoji   | Required                                                                           | —          |


---



## 4. State semantics (meaning must be preserved)

These come from the project's state rules (`claude/r2c-ui-state-rules.md`). Restyle the look, but keep three clearly different levels, and give each one a cue that doesn't rely on color alone.


| Meaning                                 | Where it appears                                                 | Current look                                              | Non-color cue           | Your look |
| --------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- | ----------------------- | --------- |
| **Selected a value** (highest strength) | Checkboxes, segmented choices, chips "on", presets               | `ink` fill + white text + ✓                               | ✓ / filled box          |           |
| **Partially selected**                  | Module checkbox when only some parts are ticked                  | `ink` fill + white dash                                   | dash glyph              |           |
| **Current location / looking at**       | Active tab, sidebar current step, open module tile, traced claim | `current-bg` + 2px `ink` frame + bold (sidebar: no frame) | frame + weight          |           |
| **Needs your attention**                | "To do" counts, "Needs your review"                              | `accent` small badge                                      | text label              |           |
| **Hover**                               | Any clickable                                                    | light gray `bg-app`                                       | cursor / underline      |           |
| **Read-only**                           | Paper brief, contribution text, module strip                     | `bg-app`, no frame                                        | absence of frame        |           |
| **Disabled / locked**                   | Locked part, locked tab                                          | gray border / 50% opacity + lock icon + reason            | lock icon + reason text |           |
| **Primary action**                      | Confirm, Apply, Upload                                           | `ink` filled standalone button                            | shape and position      |           |
| **Not in scope / not chosen**           | Out-of-scope claim, unbuilt module                               | dashed gray border; hatched tile                          | dashed / hatch pattern  |           |


---



## 5. Tag families (each needs a distinct, legible style)


| Family                               | Values                                                                       | Current                                                       | Your value |
| ------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------- |
| **Origin of a module**               | New · Core / New · Supporting / Modified / Reused                            | black+lime / lime / dashed outline / gray                     |            |
| **Premise support**                  | Shown in this paper / Cited from prior work / Shown once (one example only)  | solid black / outline / orange                                |            |
| **Value state**                      | Temporary / R2C value / Your choice / Your value / Accepted / Confirmed      | gray / gray / black / black / outline / green                 |            |
| **Value source**                     | From the paper / From cited work / Common practice / AI guess / Author reply | solid outline / gray outline / dashed / orange dashed / green |            |
| **Impact**                           | High / Mid / Low / Same / Info                                               | orange / amber / gray / outline                               |            |
| **Phase**                            | Paper map / Pre-run / While coding / Author reply                            | gray pill with border                                         |            |
| **Gap status**                       | Not stated / Partly stated / Contradictory / Differs by table                | plain text; Contradictory in warning color                    |            |
| **Question status**                  | Drafted / Sent · awaiting reply / Answered · applied                         | text chip                                                     |            |
| **Claim scope**                      | In scope / Out of scope · needs M#                                           | solid chip with ✓ / dashed gray                               |            |
| **Evidence strength**                | Strong / Moderate / Mixed / Thin                                             | 3-segment meter                                               |            |
| **Confidence (R2C can build alone)** | High / Medium                                                                | black fill / outline                                          |            |


---



## 6. Components

For each one, give the look for every listed variant and state.


| Component                    | Variants / states needed                                                | Current spec (summary)                                    | Your input |
| ---------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- | ---------- |
| Button · primary             | default, hover, disabled                                                | ink fill, white 14px/700, min-height 44px, padding 0 18px |            |
| Button · ghost / secondary   | default, hover                                                          | white, 1px ink border, 40px, 13px/600                     |            |
| Link button                  | default, hover                                                          | 12.5px/700 underlined, offset 3px                         |            |
| Icon button (close ×)        | default, hover                                                          | 40×40, 1px gray border                                    |            |
| Chip / toggle chip           | default, on, hover, ask-variant                                         | 36px, 1px ink border, 12px; on = ink fill                 |            |
| Segmented control            | default, hover, selected (✓)                                            | gray track, ink selected                                  |            |
| Tabs (top workspace)         | default, current, disabled (locked), with count badge                   | underline 2px, 13px/600                                   |            |
| Checkbox (tri-state)         | off, on, mixed, hover, disabled, focus                                  | 22px square, 2px ink border                               |            |
| Radio option card            | default, selected                                                       | bordered card with title, value, description              |            |
| Text input / textarea        | default, focus, placeholder                                             | 1px border, 40px                                          |            |
| Card                         | default, provisional (dashed), confirmed/collapsed                      | white, 1.5px ink border; header, body, footer             |            |
| Module tile                  | default, hover, current, not-built (hatch), with checkbox bar           | grid cell; current = pale lime + frame + 5px bottom bar   |            |
| Claim row                    | default, traced/selected                                                | two columns: claim and evidence                           |            |
| Premise card                 | default, lit, dimmed                                                    | small card with tag                                       |            |
| Summary tier (stat cell)     | default, action (accent)                                                | label, big number, description, "See →"                   |            |
| Gap row                      | default, with question, actions                                         | number, name, status, value + tag + source, actions       |            |
| Data table                   | header, row, matched/same row, scroll on small screens                  | `.dtab`                                                   |            |
| Sidebar project item         | collapsed, expanded, current paper, status color (hot / running / done) | title + status line + chevron                             |            |
| Sidebar step                 | step (numbered), sub-step (indented), record (Alignment log), current   | 32–36px rows                                              |            |
| Top bar                      | brand, breadcrumb, questions button with count                          |                                                           |            |
| Scope bar (sticky footer)    | items + primary action, confirmed state                                 | top border 1.5px ink                                      |            |
| Modal                        | header, body, footer                                                    | 560px max, 2px ink border, scrim                          |            |
| Drawer (right)               | header, list items, footer actions                                      | 480px, 2px left border                                    |            |
| Toast                        | message, Undo, Dismiss                                                  | ink bg, white 13px, bottom center                         |            |
| Chat message                 | assistant, user                                                         | 13.5px, line-height 1.65                                  |            |
| Chat proposal card           | open, applied, dismissed                                                | 1.5px ink border                                          |            |
| Suggestion chip (chat)       | default, hover                                                          |                                                           |            |
| Badge / count                | accent, pending (gray), done (green)                                    | 11px/700                                                  |            |
| Empty state                  | title, text, primary action                                             | 40px title                                                |            |
| Skeleton loader              | 3 lines                                                                 | gray bars                                                 |            |
| Step list (Generate modules) | queued, running, done                                                   | numbered rows with status                                 |            |
| "New gap" alert card         | default                                                                 | ink border, badge, actions                                |            |


---



## 7. Data visualization components


| Component                 | Needs                                                                 | Your input |
| ------------------------- | --------------------------------------------------------------------- | ---------- |
| Stacked status bar        | 3 segment colors + legend swatches                                    |            |
| Expected-variation axis   | axis line, ticks, labels, paper marker, solid band, hatched wide band |            |
| 5-step "How close" slider | track gradient or steps, knob, tick marks, active label               |            |
| Evidence-strength meter   | 3 segments: filled / empty                                            |            |
| "Can it run?" indicator   | dot or glyph + "Yes" label                                            |            |


---



## 8. Brand and content


| Item                    | Current                                    | Your input                       |
| ----------------------- | ------------------------------------------ | -------------------------------- |
| Product name / wordmark | "Paper2Code", Archivo 900, 20px, text only | Logo files (SVG), wordmark rules |
| Favicon / app icon      | none                                       |                                  |
| Tone of UI copy         | Short, plain, sentence case; English       | Keep / change                    |
| Language(s)             | English UI                                 |                                  |


---



## 9. Constraints any new guide must meet

- **Contrast:** text at least 4.5:1 (3:1 at 24px and up); UI component states at least 3:1 against their surroundings. Pale backgrounds such as `current-bg` can't carry a state alone; pair them with a frame, weight or glyph.
- **No color-only meaning:** every state and tag family needs a second cue (text, glyph, pattern or border style).
- **Touch targets:** at least 44px for primary controls.
- **Responsive:** works at phone width; sidebar and chat stack; wide tables scroll inside a box.
- **Fonts:** must be available from Google Fonts or supplied as files (woff2).
- **Icons:** stroke SVG, no emoji.
- **Density:** the screens are information-dense, so the type scale has to stay legible from 11px upward.

---



## 10. Deliverables checklist (what to send back)

- [ ] Color tokens (Sections 2.1–2.5) with hex values
- [ ] Typeface choice and files or Google Fonts names
- [ ] Type scale (about 6–8 steps) mapped to the roles in 3.2
- [ ] Spacing scale, radius, border widths, elevation, motion (3.3)
- [ ] Layout widths and breakpoint (3.4)
- [ ] Icon set or style rules (3.5)
- [ ] Look for each state meaning (Section 4)
- [ ] Look for each tag family (Section 5)
- [ ] Component specs with states (Section 6)
- [ ] Data-viz styles (Section 7)
- [ ] Logo and wordmark assets (Section 8)
- [ ] Optional: one reference screen (for example, Pre-run alignment) in the new style