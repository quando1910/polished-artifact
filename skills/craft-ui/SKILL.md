---
name: craft-ui
description: Default UI style of the polished-artifact plugin. Use it for every website, web page, HTML file, artifact, dashboard, landing page, docs page, interactive explainer or visualizer (including hardware such as Arduino, ESP32, robots, IoT) whenever the user has not named another style from this plugin. Load it BEFORE writing any HTML, CSS, JSX or component styling. Look: warm cream paper, navy ink, one teal accent, hairline beige borders, condensed uppercase labels, Lucide line icons, isometric SVG drawings, quiet motion. Triggers: build a website, make a page, design a UI, landing page, dashboard, visualizer, interactive diagram, web UI, in any language the user writes in.
---

# Craft UI

This is the default style of the `polished-artifact` plugin. Use it unless the user names another style from the plugin. It overrides your default taste. When another design skill also applies (for example `artifact-design`), follow that skill for the publishing contract (title, CDN rules, dark-mode guards) and THIS skill for the look.

The look: a technical drawing on warm paper, like an engineer's workbench. Calm, precise, crafted. Not a SaaS template.

## Before you write code

This skill ships a small UI library in its own folder (the folder that holds this SKILL.md):

| File | What it gives you |
|---|---|
| `tokens.css` | Colours, fonts, base elements, components (`.panel`, `.tab`, `.btn`, `.code`, `.step-card` …) |
| `layout.css` | Page patterns (explorer, landing, docs, dashboard) and the SVG drawing styles |
| `craft.js` | Isometric drawing helpers, tabs, part selection, code highlighting, clock, theme toggle (global `Craft`) |
| `example.html` | A full explorer page built with the three files above |

1. **Copy the library, never retype it.** Copy the files with a shell command, then link them:
   - Project or local page: `cp <skill folder>/{tokens.css,layout.css,craft.js} <page folder>/`.
   - Artifact: copy them to the scratchpad and publish them as supporting files (`files: {"tokens.css": …, "layout.css": …, "craft.js": …}`).
   - Only when the user explicitly needs one self-contained file: inline them with a script (`python`/`sed` replacing each `<link>`/`<script src>` with the file contents), not by writing them out yourself.
   - Never paste these files into `<style>`/`<script>` blocks and never re-implement what they already do.
2. Start every page from this head:
   ```html
   <link href="https://fonts.googleapis.com/css2?family=Asap:wght@400;500;600;700&family=Asap+Semi+Condensed:wght@500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
   <link rel="stylesheet" href="tokens.css">
   <link rel="stylesheet" href="layout.css">
   <script src="https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js"></script>
   <script src="craft.js"></script>
   ```
   End the page script with `Craft.ready()`.
3. Pick the page pattern from **Page patterns** below. Write only markup, data, and (if needed) the scene drawing. Page-specific CSS stays under ~30 lines.

## Core rules (every page)

1. **Palette.** Paper `--bg #f6eddd`, cards `--card #f9f2e5`, text `--ink #4f535b`, headings `--navy #18213d`, one accent `--teal #1aa3a1`, borders `--line #cec0ad`. No pure white, no pure black, no purple, no blue-violet gradients, no neon. A second accent is allowed only for semantic meaning (wire colours, code syntax, error `--red`).
2. **Fonts.** `Asap` for body, `Asap Semi Condensed` for headings and labels, `JetBrains Mono` for code, numbers, pins, readouts, clock. Load from Google Fonts. Never Inter, Roboto, Arial, Poppins.
3. **Labels are uppercase.** Section titles, tabs, tags, buttons and card titles: condensed, uppercase, weight 600–700, `letter-spacing: .04–.06em`. The wordmark uses `.13em`. Body text stays sentence case.
4. **Hairlines, not blocks.** Every surface is a 1px `--line` border on a near-paper fill. Radius 7–12px only (pill 999px for readouts). No thick borders, no heavy fills.
5. **Warm, long, soft shadows.** `--shadow-float: 0 18px 34px -22px rgba(60,45,20,.6)` for floating things; flat cards get no shadow. Add `inset 0 1px 0 rgba(255,255,255,.7)` for the paper-edge highlight. Never grey `rgba(0,0,0,…)` shadows.
6. **Blueprint background.** The main canvas area uses the `.blueprint` class: a faint square grid with a radial light spot. Decorative traces (thin `--trace` polylines ending in small dots) near the edges are optional.
7. **Header.** Uppercase wordmark (`.13em` tracking) with a short tracked tagline under it (`.eyebrow`, for example `EXPLORE · UNDERSTAND · BUILD`). The layout must work at 375px wide without horizontal scroll.
8. **Visuals are drawn, not decorative filler.** When the page shows a thing (a device, a system, a flow), draw it as inline SVG in the palette with `#18213d` outlines; isometric is preferred. Never use stock photos, emoji, or a large icon as the main visual. Do not add Three.js or any 3D library unless the project already uses it or the user asks for 3D. Live values sit in `.readout` pills.
9. **Icons: Lucide only, never hand-drawn.** Load `https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js` (exact version), write `<i data-lucide="NAME"></i>`, call `lucide.createIcons()` after every render that adds icons. Pick NAME from the icon table below; use another Lucide name only when no row fits. Never write `<svg><path …>` for a UI icon, never use emoji or icon fonts. Size and stroke come from tokens.css. Inside a feature row wrap it in `.icon-box`.
10. **Motion is quiet.** Hover = border darkens + 1px lift. Flows (wires, data paths) may animate with `stroke-dashoffset`. No bounces, no large fades. Respect `prefers-reduced-motion`.

## Page patterns (choose one, use only what fits)

| Page type | Layout |
|---|---|
| Interactive visualizer / explorer (hardware, system, flow) — `<body class="explorer">`, markup as in example.html (`.app`, `.rail`, `.top`, `.stage`, `.inspector`, `.steps`) | Left icon rail → header → centre `.blueprint` stage with the drawn object → right inspector (`.tabs`) → optional bottom `.step-card` strip. Parts carry `.tag` labels with leader lines; clicking a part outlines it in `--teal` and updates the inspector. See example.html. |
| Landing / intro page — `.site-head`, `.hero` (`.lead`, `.visual`), `.section`, `.card-grid`, `.site-foot` | Header → hero section on `.blueprint` with a drawn visual and one primary `.btn-primary` → `.feature` rows or `.panel` cards → footer. |
| Docs / tutorial — `.site-head`, `.docs` > `.toc` + `article` | Header → left table of contents → readable column (max 72ch) of `.panel-body` sections, `.code` blocks, `.step-card` navigation. |
| Dashboard / tool — `.site-head`, `.dash` > `.panel` (`.wide`, `.full`), `.stat`, `.stat-label` | Header → grid of `.panel` cards; numbers in mono; `.readout` for live values; `.progress` for ratios. |

A short loading screen (logo, wordmark, teal `.progress`, `LOADING THE …` caption, ≤1.2s) is allowed only when the page draws a heavy visual on start.

## craft.js API

Drawing (`Craft.iso`, all return SVG strings; world axes x = right-down, y = left-down, z = up):

| Function | Draws |
|---|---|
| `box(x, y, z, w, d, h, color)` | Solid block, faces shaded from one physical colour |
| `cylX(x0, x1, cy, cz, r)` / `cylY(cx, y0, y1, cz, r)` | Cylinder along x / y |
| `discX(x, cy, cz, r, fill)` / `discY(cx, y, cz, r, fill)` | Flat disc facing x / y |
| `wheel(cx, y0, y1, cz, r)` | Wheel with hub; `spin(angle)` rotates all spokes |
| `part(id, svg)` | Clickable group linked to the inspector |
| `wire(a, b, color, lift)` | Arched wire between two `[x, y, z]` points; pulses when the stage has class `signals` |
| `tag(anchor, dx, dy, text, partId)` | Uppercase label with leader line |
| `readout(anchor, dx, dy, id, text)` | Navy value pill; update with `Craft.set(id, text)` |
| `render(svg, markup)` | Puts the scene in an `<svg>` and sizes the tags |

Wrap a scene in `<g class="hw">` so parts get the ink outline. Draw back to front.

Page: `Craft.tabs(root, fn)`, `Craft.selectable(root, fn)` → returns `select(id)`, `Craft.toggle(btn, fn)`, `Craft.highlight(lines)` → HTML for `<pre class="code">`, `Craft.clock(el)`, `Craft.themeToggle(btn)`, `Craft.set(id, text)`, `Craft.icons()`, `Craft.$`, `Craft.$$`, `Craft.ready()`. Logos: `<svg class="logo"></svg>` is filled by `Craft.ready()`.

## Components (use these class names; styles are in tokens.css)

Never restyle these classes or rebuild their visuals by hand. Write only the markup shown; tokens.css draws the rest, so every page looks identical.

| Class | Use |
|---|---|
| `.panel` | Outer card shell (`--card-soft`, radius 12) |
| `.panel-body` | Inner card (`--card`, radius 10) |
| `.tabs` / `.tab[aria-selected=true]` | Inspector tabs; active = navy text + 2px navy underline |
| `.feature` + `.icon-box` | Icon square + one-line fact |
| `.tag` | Floating uppercase label on a drawn visual |
| `.readout` | Navy pill, mono, light text — live values |
| `.btn` / `.btn-primary` | Ghost square button / navy gradient button |
| `.code` | Mono code block, line-number gutter, keywords `--kw`, functions `--fn`, params `.param` teal |
| `.step-card` | Bottom strip card. Markup is exactly `<button class="step-card"><svg>thumb</svg><span>1. Meet the board</span></button>`. The `>` chevron and the `.done` teal dot come from CSS: never add your own chevron (no `›`, `>`, `→` text, no icon). |
| `.progress` | 6px track `--track`, teal gradient fill |
| `.eyebrow` | Tiny uppercase muted label above a title |

## Icon table (same concept → same icon, every time)

| Concept | Lucide name | Concept | Lucide name |
|---|---|---|---|
| Home | `house` | Lessons / docs | `book-open` |
| Chip / board / parts | `cpu` | Simulate / demo | `monitor-play` |
| Run / pause | `play` / `pause` | Copy | `copy` |
| Expand | `maximize-2` | Settings | `settings` |
| Theme | `moon` / `sun` | Language | `globe` |
| Labels | `tag` | Signal / PWM | `activity` |
| Power / voltage | `zap` | Battery | `battery-medium` |
| Wi-Fi / Bluetooth | `wifi` / `bluetooth` | Sensor / distance | `radar` |
| Time / timing | `clock` | Warning | `triangle-alert` |
| Info | `info` | Motor / gear | `cog` |
| Direction / swap | `arrow-left-right` | LED / light | `lightbulb` |
| Temperature | `thermometer` | Speed / gauge | `gauge` |
| Wire / connection | `cable` | Done | `check` |

Drawn visuals (devices, diagrams, step thumbnails) are NOT icons: draw them with `Craft.iso`.

## Content voice

- Short, concrete sentences. One idea per feature row ("One PWM pin per motor, 0–255 each").
- Numbers and pin names in mono: `GPIO 25`, `3.3 V`, `0/16`.
- Explain the subject directly: what it is, what each part does, how to use it.

## Colours are fixed: always the cream paper look

- The page ALWAYS opens in the light cream palette, even when the OS or browser is in dark mode. This overrides any other skill (for example `artifact-design`) that asks for automatic `prefers-color-scheme` dark mode.
- Do not add `@media (prefers-color-scheme: dark)` rules. Set `color-scheme: light`.
- Night mode is optional and only via a manual toggle that sets `data-theme="dark"` (tokens in tokens.css).
- Use the hex values in tokens.css exactly. Do not "improve", tint or re-balance them.

## Final check (do it before you deliver)

- [ ] tokens.css, layout.css and craft.js are copied files, not retyped; page CSS is short.
- [ ] Opens in cream light mode even with the OS in dark mode.
- [ ] Every UI icon is `<i data-lucide>` from the icon table; no hand-written icon paths.
- [ ] Only tokens.css colours; no `#fff`, `#000`, purple or default blue links.
- [ ] Three fonts loaded and used for their roles; all labels uppercase + tracked.
- [ ] Main visual (if any) is drawn inline SVG in the palette; no stock photo, emoji or unrequested 3D library.
- [ ] Page pattern chosen from the table; `.blueprint` grid on the main canvas area.
- [ ] Borders 1px, radius 7–12, shadows warm.
- [ ] Works at 375px wide without horizontal scroll.
- [ ] Take a screenshot. Fix anything that looks like a generic template.
