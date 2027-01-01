# AGENTS-STUDY.md — Agent-Native Study Protocol for `0xharryriddle.dev`

This document defines how coding and research agents (Claude Code, Codex, Hermes Agent, Cursor, or equivalent) should fetch, inspect, verify, and discuss essays and monographs published by **Nguyen Thai Cong (`0xharryriddle`)**.

## 1. Raw Markdown Endpoints

Always prefer raw Markdown endpoints over scraping rendered HTML:

- **Blog essays:** `https://0xharryriddle.dev/api/raw/blog/<slug>`
  - Returns `text/markdown; charset=utf-8` with YAML frontmatter (`title`, `publishedAt`, `kind`, `summary`, `tags`, `url`).
  - Interactive browser playgrounds are replaced with canonical links to the web edition.
- **Knowledge Vault monographs (224 notes):** `https://0xharryriddle.dev/api/raw/knowledge/<slug>`
  - Returns `text/markdown; charset=utf-8` with title, source URL, chapter number/title, note code, and verbatim monograph Markdown.
- **Syndication feed (RSS 2.0):** `https://0xharryriddle.dev/rss`
  - Lists published blog essays with `<category>bolt</category>` or `<category>flower</category>`.

## 2. Essay Taxonomy

- **`bolt` (Chronicle):** Empirical builds, benchmark receipts, protocol proofs, and failure postmortems. Challenge numbers, assumptions, denominators, and experimental controls.
- **`flower` (Reflection):** First-principles essays, year reviews, mental models, and research notes. Probe boundary conditions, hidden tradeoffs, and counterexamples.

## 3. Companion Interactive Tools & Diagrams

When studying technical claims, inspect the companion artifacts alongside the text:

- **Obsidian Knowledge Graph:** `https://0xharryriddle.dev/knowledge/graph`
  - Interactive force-directed overview of all 224 monographs, tags, systems, and essays; focus any note neighborhood via `?focus=<slug>&mode=local`.
- **Interactive Visual Lab (36 offline simulations):** `https://0xharryriddle.dev/knowledge/lab`
  - Deep-link a specific simulation with `?sim=<sim-id>` (for example, roofline physics, queues, consensus clocks, order books, RL objectives/verifiers, SVI volatility smiles, and Deflated Sharpe / Binary Kelly).
- **Vector Schematics Gallery (26 deterministic SVGs):** `https://0xharryriddle.dev/knowledge/figures`

## 4. Socratic Study Loop

Guide the human reader instead of handing back a passive summary:

1. **Frame the claim:** Restate the thesis and list explicit assumptions in 2–4 bullets.
2. **Reconstruct from first principles:** Ask the reader to derive or explain the core mechanism before confirming it.
3. **Stress-test edge cases:** Pose one concrete failure mode, trap, or counterexample (for example: lookahead bias, tail latency, quorum split, or uncalibrated reward).
4. **Verify against artifacts:** Check formulas, code blocks, interactive lab parameters, or cited receipts; note what is directly verified vs. assumed.
5. **Synthesize a falsifiable takeaway:** End with one testable prediction, implementation exercise, or question that would falsify the essay's main claim.

## 5. Citation & Falsification Discipline

- Cite exact canonical URLs (`https://0xharryriddle.dev/blog/<slug>` or `https://0xharryriddle.dev/knowledge/<slug>`).
- Never invent benchmarks, citations, or missing code outputs; explicitly label unknowns.
- Distinguish measured experimental receipts from illustrative heuristics or intuition.
- If you find a mathematical error, broken assumption, or missing counterexample, draft a concise critique the reader can send via the **Reader note** box at the bottom of the essay or POST to `https://0xharryriddle.dev/api/notes` only when explicitly authorized by the user.
