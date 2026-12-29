# AGENTS.md — Project Context for AI Agents

> This file is the single source of truth for any AI agent working on this codebase.
> Read it fully before making any changes. Update it whenever you add new routes,
> components, data shapes, or conventions.

> **Token Efficiency** — Before acting, jump to [§ 0 Token Efficiency](#0-token-efficiency)
> and internalize those rules. They apply for the entire session.

---

## 0. Token Efficiency

These rules apply for **every interaction** with this codebase. Follow them without exception.

- **Never re-read files you just wrote or edited.** You already know the contents.
- **Never re-run commands to "verify" unless the outcome was uncertain.** A clean `npm run build` is enough; do not run it twice.
- **Don't echo back large blocks of code or file contents unless explicitly asked.** Summarise the change, not the result.
- **Batch related edits into single operations.** If 5 files need changes, edit all 5 before running the build — not one at a time.
- **Skip filler phrases** like "I'll now…", "Let me…", "Sure!", "Certainly!", or "I've completed…". Act immediately.
- **If a task needs 1 tool call, don't use 3.** Plan the full approach before making any call.
- **Do not summarise what you just did** unless the result is ambiguous or you need input to continue.
- **Prefer targeted edits over full-file rewrites.** Replace only the lines that change.
- **Ask at most one clarifying question at a time**, and only when the answer would materially change the approach.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Owner** | Nguyen Thai Cong (alias: `0xharryriddle`) |
| **Live URL** | https://0xharryriddle.dev |
| **GitHub** | https://github.com/0xharryriddle |
| **Hugging Face** | https://huggingface.co/0xharryriddle |
| **X (Twitter)** | https://x.com/0xHarryNguyenVN |
| **Role** | Independent Researcher & Systems Engineer |
| **Location** | Ho Chi Minh City, Vietnam |
| **Focus** | AI Agents, Post-Training, Quantitative Systems, Formal Protocol Verification |

This is a **two-layer archival studio portfolio** inspired by the spatial depth of `binhph.am` and the calm botanical minimalism of `garden.binhph.am`, unified by the thesis **"Maximize Human Potential"** (mastering and befriending AI like a new industrial revolution):
- **Infinite Spatial Canvas (`/` · `/systems` · `/academic` · `/story`)**: Seamless `100dvh` drafting-paper canvas (`AtelierStage` + `InfiniteCanvas` + floating bottom-right `StudioDock` with `home · builder · academic · garden · story`, lighting toggle, and `/` search):
  - **`/` (`home`)**: Manifesto + interactive **Human × AI Companion** ritual where visitors drag or click 3 artifact tokens (`15-Trap Oracle`, `GRPO Trace`, `TLA+ Proof`) onto the companion for real README-verified receipts, plus portals to Builder, Academic, and Garden.
  - **`/systems` (`builder`)**: Spatial constellation of 6 public builds (`VietQuant`, `Tread-Quant`, `LatticeBridge`, `hermes-pmxt`, `appimagectl`, `SAGE`), print plates, curved Bezier connectors, Experience & Roots card, and calm `InDepthDrawer`.
  - **`/academic` (`academic`)**: Calm scholar bio, Research Trajectory, clickable SVG paper diagrams, Wall of Honors (`Santa 2026`, `Halo`, `Viettel AI`, `UIT`), Research Log preview, and `InDepthDrawer` with Abstract, figure lightbox, and 1-click Copy BibTeX.
  - **`/story` (`story`)**: Horizontal 3-act chronicle tracing first principles → industrial AI leverage → verifiable AI collaboration.
- **Dedicated Solarpunk Pixel Garden (`/garden`)**: Serene borderless split inspired by `garden.binhph.am` (`GardenStage` + `GardenField` + `src/garden/` `Uint32Array` pixel-buffer engine with `draw-botanicals.ts` & `draw-actors.ts`) featuring blank archival paper (`#FAF7EF` morning, `#F7EFE2` golden, `#0B1018` night), multi-tone wind-swaying botanical specimens (`quant-bloom`, `tread-bot` cedar vine-draped candlestick easel with moss-capped tuning robot, `coin-lotus`, `bot-sprout`, `laurel-crown`, `folio-bloom`), 3 large (`38–64` CSS px) moss-harmonized ceramic/terracotta/brass roaming robots (`humanoid`, `mars-rover`, `robo-dog`) with living sprouts, a walking human keeper figure watering sprouts, tinkering beside charts, and chatting with bots, sculpted ground `BTC`/`ETH`/`SOL` coins, wind-drifting archival banknotes with close attached shadows, pixel-exact `1px` ink hover contours, `opacity: 0.30` spotlight dimming, domain category filters, and click-to-greet / click-paper-to-plant interactions.
- **Knowledge Vault (`/knowledge` · `/knowledge/[slug]` · `/knowledge/figures` · `/knowledge/lab`)**: Static archival monograph library synced from `harry-learn-everything` via `scripts/sync-knowledge.mjs` (`15` numbered chapters, `212` notes, `22` deterministic SVG schematics, `32` offline interactive simulations with KaTeX math and client-side Mermaid rendering). `/knowledge/lab` runs full-`100dvh` inside `SiteChromeShell`, while `/knowledge`, `/knowledge/[slug]`, and `/knowledge/figures` keep `Navbar`, `Footer`, and `SaigonAtmosphere`.
- **Subpages (`/projects`, `/blog`, `/experience`, `/about`, `/community`, `/resume`)**: Keep the translucent `Navbar`, `Footer`, and `SaigonAtmosphere` horizon backdrop via `SiteChromeShell`.

Every public link in the catalog and scholarly profile must resolve cleanly (HTTP 200) to public repositories, Hugging Face artifacts, or published documentation. Do not link private/404 repositories.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (`strict: true`) |
| Styling | Tailwind CSS 3 + CSS custom properties in `src/app/globals.css` |
| Fonts | `Space Grotesk` (`--font-display`), `Newsreader` variable optical serif (`--font-serif`), `IBM Plex Mono` (`--font-mono`), `Geist Sans` (`--font-geist-sans`), `Geist Mono` (`--font-geist-mono`) |
| MDX | `next-mdx-remote` (RSC mode) + `remark-gfm` + `sugar-high` |
| Knowledge Pipeline | `unified`, `remark-parse`, `remark-gfm`, `remark-math`, `remark-rehype`, `rehype-katex`, `rehype-stringify`, `katex`, `mermaid` |
| Linter / Formatter | Biome 2 (`biome.json`) + `next lint` |
| Package manager | npm |
| Icons | `lucide-react` |
| Deployment | Vercel (`NEXT_PUBLIC_BASE_URL`) |

---

## 3. Repository Layout

```
harryriddle/
├── content/
│   ├── knowledge/                 # Synced numbered vault chapters (00–95, .md only; excludes external/my-os/)
│   └── tutorials/                 # MDX tutorials served at /community/tutorials/[slug]
├── public/
│   ├── art/                       # Saigon skyline copperplates (cream & ink) + 6 mixed-media system print plates (plate-*.webp)
│   ├── blog/                      # Localized blog diagrams
│   ├── brand/                     # ntc-monogram.svg
│   ├── figures/                   # Clean SVG technical diagrams for SAGE, LatticeBridge, Tread-Quant, Santa 2026
│   ├── knowledge-figures/         # 22 deterministic SVG schematics synced for /knowledge/figures
│   ├── knowledge-lab/             # 32 offline interactive simulations synced for /knowledge/lab
│   ├── screenshots/               # Cropped application screenshots (appimagectl-main.png)
│   ├── sprites/                   # 256×256 crisp pixel bust portraits (portrait-builder.webp, portrait-scholar.webp)
│   └── *.svg / *.png / *.ico      # Company & education logos
├── scripts/
│   └── sync-knowledge.mjs         # Idempotent ingestion script generating content/knowledge, public/knowledge-*, and knowledge-index.json
├── src/
│   ├── app/
│   │   ├── about/page.tsx         # /about — bio, stack, timeline, links
│   │   ├── academic/page.tsx      # /academic — AtelierStage ('academic' infinite study canvas)
│   │   ├── blog/
│   │   │   ├── [slug]/page.tsx    # /blog/:slug — individual technical blog post
│   │   │   ├── posts/*.mdx        # Canonical local MDX blog posts
│   │   │   ├── page.tsx           # /blog — Blogs archive
│   │   │   └── utils.ts           # getBlogPosts(), getAllBlogPosts(), formatDate()
│   │   ├── community/             # /community & /community/tutorials/:slug
│   │   ├── companies/page.tsx     # Redirects permanently to /experience
│   │   ├── experience/page.tsx    # /experience — work & education timeline
│   │   ├── garden/page.tsx        # /garden — Dedicated Living Paper Garden (Uint32Array meadow)
│   │   ├── knowledge/
│   │   │   ├── [slug]/page.tsx    # /knowledge/:slug — 3-column monograph reader (KaTeX + Mermaid)
│   │   │   ├── figures/page.tsx   # /knowledge/figures — 22 SVG schematic gallery with lightbox
│   │   │   ├── lab/page.tsx       # /knowledge/lab — Full-viewport iframe wrapper for 32 interactive sims
│   │   │   └── page.tsx           # /knowledge — Knowledge Vault hub & instant explorer
│   │   ├── og/route.tsx           # /og?title=... — dynamic OG image (1200x630)
│   │   ├── projects/
│   │   │   ├── [slug]/page.tsx    # /projects/:slug — system dossier
│   │   │   └── page.tsx           # /projects — 6 public builds
│   │   ├── research/page.tsx      # Redirects permanently to /academic
│   │   ├── resume/page.tsx        # /resume — CV summary & upcoming PDF slot
│   │   ├── rss/route.ts           # /rss — RSS 2.0 feed
│   │   ├── story/page.tsx         # /story — AtelierStage ('story' horizontal chronicle)
│   │   ├── systems/page.tsx       # /systems — AtelierStage ('builder' systems constellation)
│   │   ├── favicon.ico
│   │   ├── globals.css            # Design tokens (morning/golden/night), garden/atelier & prose helpers
│   │   ├── layout.tsx             # Fonts, pre-paint lighting initializer, CommandPalette, SiteChromeShell
│   │   ├── not-found.tsx          # 404 page
│   │   ├── page.tsx               # / — AtelierStage ('home' manifesto + Human × AI Companion)
│   │   ├── robots.ts              # /robots.txt
│   │   └── sitemap.ts             # /sitemap.xml
│   ├── components/
│   │   ├── atelier/               # Infinite spatial canvas UI (atelier-stage, infinite-canvas, canvas-edges, studio-dock, indepth-drawer, human-ai-loom, catalog)
│   │   ├── garden/                # Dedicated /garden UI (garden-stage, garden-field, specimen-icons)
│   │   ├── knowledge/             # Knowledge Vault UI (knowledge-hub, knowledge-article, mermaid-enhancer, figure-gallery, visual-lab-frame)
│   │   ├── academic-shell.tsx     # Responsive 3-column Academic layout + collapsible Research Log
│   │   ├── academic-sidebar.tsx   # Left researcher rail + brand icons + live GitHub stars (hidden when 0)
│   │   ├── brand-icons.tsx        # Monochrome SVG brand marks (GitHub, Hugging Face, X, PyPI, Docs)
│   │   ├── command-palette.tsx    # Instant ⌘K / '/' search palette with ntc-world-jump & ?focus= support
│   │   ├── footer.tsx             # Translucent press colophon footer (subpages only)
│   │   ├── mdx.tsx                # CustomMDX wrapper (remark-gfm, sugar-high, Callout, Table)
│   │   ├── navbar.tsx             # Sticky chrome with Builder | Academic switch & Garden/Search/Theme (subpages only)
│   │   ├── posts.tsx              # BlogPosts server list
│   │   ├── publications-list.tsx  # Filterable manuscripts with #id anchors, BibTeX copy, & figure lightbox
│   │   ├── saigon-atmosphere.tsx  # Subtle full-bleed Ho Chi Minh City copperplate skyline (subpages only)
│   │   ├── site-chrome-shell.tsx  # Omits outer Navbar/Footer/SaigonAtmosphere on full-canvas routes
│   │   ├── theme-provider.tsx     # Morning / Golden / Night lighting + backward-compat Light/Dark theme context
│   │   └── tutorial-list.tsx      # Tutorial cards & difficulty/status indicators
│   ├── garden/                    # Pure TypeScript procedural Uint32Array pixel-buffer botanical engine (types, palettes, garden-engine)
│   ├── data/
│   │   ├── companies.ts           # Work & training history
│   │   ├── competitiveWork.ts     # Santa 2026, White Circle Halo, Viettel Task 2
│   │   ├── education.ts           # UIT B.S. Software Engineering
│   │   ├── knowledge-index.json   # Generated catalog index for /knowledge, CommandPalette, and sitemap.ts
│   │   ├── openSourceWork.ts      # 4 public GitHub repos shown in Academic sidebar
│   │   ├── papers.ts              # 3 public manuscripts/artifacts with abstracts & BibTeX
│   │   ├── products.ts            # 6 curated public systems/OSS/research entries
│   │   ├── researchLog.ts         # Timestamped milestones for Academic right rail
│   │   └── techStacks.ts          # Technical stack groups for /about
│   └── lib/
│       ├── blog-normalize.ts      # Normalizes Notion & imported Markdown
│       ├── knowledge-markdown.ts  # Markdown → HTML pipeline (GFM, KaTeX, wikilinks, figures, TOC, Mermaid)
│       ├── knowledge-types.ts     # Shared TypeScript contract & KNOWLEDGE_TRACKS metadata
│       ├── knowledge.ts           # Server loader for knowledge-index.json and monograph files
│       ├── notion.ts              # Optional Notion CMS integration (blog posts + database adapters)
│       └── utils.ts               # cn() and formatDate()
├── biome.json
├── next.config.mjs                # Permanent 308 redirects (/research, /companies) & remote image whitelist
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. Design System & Theme Behavior

### Color Tokens (`src/app/globals.css`)

- **Morning Daylight Default (`[data-theme="light"][data-lighting="morning"]`):**
  - `--bg-canvas`: `#f7f5ef` (cotton rag paper)
  - `--bg-surface`: `#fdfcf9` (vellum)
  - `--bg-recess`: `#ebe6da` (recessed folio)
  - `--ink-primary`: `#0b121e` (deep Prussian fountain-pen ink)
  - `--accent-primary`: `#173d70` / `--accent-primary-text`: `#123462` (Prussian ultramarine)
  - `--accent-secondary`: `#825b19` (antiqued ochre-gold)
  - `--accent-cobalt`: `#134582`
- **Golden Hour (`[data-theme="light"][data-lighting="golden"]`):**
  - `--bg-canvas`: `#f7efe2` (apricot alabaster)
  - `--bg-surface`: `#fcf8ef` (warm vellum)
  - `--bg-recess`: `#ebdcca` (warm sand recess)
  - `--ink-primary`: `#1c1814` (espresso ink)
  - `--ink-secondary`: `#3b3228`
  - `--accent-primary`: `#b8561e` / `--accent-primary-text`: `#964012` (burnt terracotta)
- **Prussian Starlight (`[data-theme="dark"][data-lighting="night"]`):**
  - `--bg-canvas`: `#0b1018` (deep Prussian night)
  - `--bg-surface`: `#111926` (elevated marine slate)
  - `--bg-recess`: `#070b11` (intaglio gallery chamber)
  - `--ink-primary`: `#efece4` (museum rag ivory)
  - `--accent-primary`: `#d4af6a` (burnished champagne gold)
  - `--accent-secondary`: `#72a6db` (cool steel cerulean)
  - `--accent-cobalt`: `#84b6e8` (calm academic prose links)

### Lighting & Theme Switcher

- `ThemeProvider` + inline `<head>` script default to `lighting='morning'` / `theme='light'` when no preference is stored, setting `data-lighting`, `data-theme`, and `colorScheme` before first paint.
- Persists both `ntc-lighting` (`'morning' | 'golden' | 'night'`) and `ntc-theme` (`'light' | 'dark'`). Legacy `ntc-theme='dark'` maps cleanly to `'night'`.
- `cycleLighting()` cycles `morning → golden → night → morning` in `WorldHUD`; `toggleTheme()` toggles `morning ↔ night` in the subpage `Navbar`.
- `SiteChromeShell` omits outer `Navbar`, `Footer`, and `SaigonAtmosphere` on `/`, `/systems`, `/academic`, `/garden`, `/story`, `/research`, and `/knowledge/lab`, leaving full viewport control to the studio canvas, pixel garden, or visual lab.

### Dual-Career Bridge Crossing & World Navigation

Visitors switch between **Builder's Cloud Garden** (`/`) and **Scholar's Study** (`/academic`) via:
1. Walking or clicking across the Arched Cobblestone Sky-Bridge (crossing `BRIDGE_MID_X = 20.5` swaps Mini-Cong's persona `builder ↔ academic`, plays chime + sparkles, and updates the URL via `history.replaceState`).
2. The `WorldHUD` pill switch (`Builder Garden | Scholar's Study`) or canvas bridge shortcut button.
3. The `⌘K` / `/` Command Palette — dispatches `window.dispatchEvent(new CustomEvent('ntc-world-jump', { detail: { entityId } }))` on world routes, or routes to `/?focus=<entityId>` / `/academic?focus=<entityId>` from subpages.
4. `WorldStage` supports three view modes: `split` (canvas + side editorial panel), `play` (full-bleed sky canvas + floating dialogue card), and `classic` (calm full-page reader).

---

## 5. Content Rules

- **Strict Public-Only Catalog:** Every URL in `products.ts`, `papers.ts`, `openSourceWork.ts`, `competitiveWork.ts`, `researchLog.ts`, and `academic/page.tsx` must point to live, public HTTP-200 targets.
- **Knowledge Vault Exclusions:** `external/my-os/` (unverified upstream license), raw `.json` files in `95 - Research and Sources/`, and private `https://github.com/0xharryriddle/learn-hft` repository URLs are intentionally excluded from `scripts/sync-knowledge.mjs` and `/knowledge` pages.
- **No Duplication on `/`:** Every system appears once across the Builder terrace — Cottage (`house-builder`), cloud pots (`VietQuant`, `Tread-Quant`, `LatticeBridge`), `hermes-pmxt` owl perch, `appimagectl` workbench, plus `SAGE` & Wall of Honors trophies on the Scholar's Study terrace.
- **Motion Discipline:** Compositor-only transitions (`transform`, `opacity`, `clip-path`), single easing tokens (`--ease-out`, `--ease-in-out`), instant `0ms` command palette, `@media (hover: hover) and (pointer: fine)` hover guards, and `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 6. Known Patterns & Gotchas

- `formatDate` lives in `@/lib/utils` for client-safe imports and is re-exported by `@/app/blog/utils`.
- All `<main>` pages manage their own horizontal container (`mx-auto max-w-[1200px] px-6 lg:px-10` or `max-w-3xl px-6 lg:px-10`) because `<main>` in `layout.tsx` allows full-bleed bands on `/`.
- Canonical blog MDX source lives strictly in `src/app/blog/posts/*.mdx`, compiled by `CustomMDX` with `remark-gfm` and `sugar-high`.
- Redirects `/research -> /academic` and `/companies -> /experience` are configured with `permanent: true` in `next.config.mjs`.
