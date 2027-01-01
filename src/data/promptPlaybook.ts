export type PromptUseCaseId =
  | 'spec'
  | 'design'
  | 'build'
  | 'verify'
  | 'context'
  | 'research'
  | 'ideation'

export type PromptFidelity = 'verbatim' | 'workflow-template'

export interface PromptUseCaseMeta {
  id: PromptUseCaseId
  label: string
  shortDescription: string
}

export interface PromptPattern {
  id: string
  title: string
  useCase: PromptUseCaseId
  fidelity: PromptFidelity
  author: string
  handle: string
  role: string
  dateLabel: string
  tags: string[]
  prompt: string
  mechanism: string
  whenItFails: string
  sourceLabel: string
  sourceUrl: string
}

export const PROMPT_USE_CASES: readonly PromptUseCaseMeta[] = [
  {
    id: 'spec',
    label: 'Spec & Discovery',
    shortDescription: 'Force deep questions and clear decision trees before any code is written.',
  },
  {
    id: 'design',
    label: 'Design & Anti-Slop',
    shortDescription:
      'Expose hidden taste choices, bound blast radius, and prevent speculative rewrites.',
  },
  {
    id: 'build',
    label: 'Build & Refactor',
    shortDescription:
      'Push past timid local fixes with ambitious goals, outcome metrics, and clean rewrites.',
  },
  {
    id: 'verify',
    label: 'Verify & Review',
    shortDescription: 'Flip the model from cheerful helper into strict test-first reviewer.',
  },
  {
    id: 'context',
    label: 'Context & Loops',
    shortDescription:
      'Stay out of the Dumb Zone, keep prefixes cacheable, and graduate prose rules.',
  },
  {
    id: 'research',
    label: 'Research & Writing',
    shortDescription: 'Cut sycophancy, trace unfamiliar systems, and pre-register claims.',
  },
  {
    id: 'ideation',
    label: 'Ideation & Eval',
    shortDescription:
      'Mine multi-channel pain points, escalate features into systems or papers, and blind-eval prompts across models.',
  },
]

export const PROMPT_PATTERNS: readonly PromptPattern[] = [
  // ── 1. Spec & Discovery (3) ──────────────────────────────────────────────
  {
    id: 'trq-ask-user-interview',
    title: 'Deep Spec Interview (AskUserQuestion)',
    useCase: 'spec',
    fidelity: 'verbatim',
    author: 'Thariq Shihipar',
    handle: '@trq212',
    role: 'Claude Code team, Anthropic',
    dateLabel: '2026',
    tags: ['interview', 'spec', 'claude-code', 'plan-mode'],
    prompt:
      "Read @SPEC.md and interview me in detail using the AskUserQuestion tool about literally anything: technical implementation, UI & UX, concerns, tradeoffs, etc. but make sure the questions are not obvious. Be very in-depth and continue interviewing me until it's complete, then write the spec to the file.",
    mechanism:
      'Turns the model from an eager implementer into an adversarial interviewer, flushing out edge cases and implicit tradeoffs before tokens are burned on code—then hands the crisp spec to a fresh session.',
    whenItFails:
      'Becomes tiring or circular on trivial one-line fixes where direct editing is cheaper than 20 interview questions.',
    sourceLabel: 'X · @trq212',
    sourceUrl: 'https://x.com/trq212',
  },
  {
    id: 'harper-one-question-spec',
    title: 'One-Question-at-a-Time Greenfield Spec',
    useCase: 'spec',
    fidelity: 'verbatim',
    author: 'Harper Reed',
    handle: '@harper',
    role: 'Engineer & former CTO',
    dateLabel: 'Feb 2025',
    tags: ['greenfield', 'spec', 'prompt-plan', 'incremental'],
    prompt:
      'Ask me one question at a time so we can develop a thorough, step-by-step spec for this idea.',
    mechanism:
      'Forces single-thread interrogation rather than dumping a 15-bullet questionnaire you skim past. Pair the resulting spec with a reasoning model to compile prompt_plan.md and todo.md for sequential execution.',
    whenItFails:
      'If the project already lives in a large brownfield repository, ground the interview in existing files and constraints first or the spec drifts away from real interfaces.',
    sourceLabel: 'harper.blog · My LLM codegen workflow',
    sourceUrl: 'https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/',
  },
  {
    id: 'pocock-grill-me-tree',
    title: 'Decision-Tree /grill-me Before Coding',
    useCase: 'spec',
    fidelity: 'workflow-template',
    author: 'Matt Pocock',
    handle: '@mattpocockuk',
    role: 'TypeScript educator & tool builder',
    dateLabel: '2026',
    tags: ['grill-me', 'alignment', 'decision-tree', 'spec'],
    prompt: `Before writing any code, grill me on this design branch by branch.

Rules:
- Walk through the decision tree one unresolved question at a time.
- Offer a concrete recommended default for each question so I can accept or override quickly.
- Check the existing codebase yourself before asking anything you can verify directly.
- Do not start implementing until every architectural branch and failure mode is resolved.`,
    mechanism:
      'Explicitly separates discoverable facts (which the agent must read from disk) from genuine human product/architecture decisions, preventing noisy boilerplate questions.',
    whenItFails:
      'Still needs a hard stop condition—without concrete defaults, open-ended grilling can drag on past diminishing returns.',
    sourceLabel: 'X · @mattpocockuk',
    sourceUrl: 'https://x.com/mattpocockuk',
  },

  // ── 2. Design & Anti-Slop (3) ────────────────────────────────────────────
  {
    id: 'trq-unspoken-taste-decisions',
    title: 'Surface Unspoken Taste & Design Decisions',
    useCase: 'design',
    fidelity: 'verbatim',
    author: 'Thariq Shihipar',
    handle: '@trq212',
    role: 'Claude Code team, Anthropic',
    dateLabel: 'Dec 2026',
    tags: ['anti-slop', 'taste', 'design', 'diff-review'],
    prompt:
      "While implementing this, keep a running list of the taste and design decisions you run into that weren't in my prompt. Output them for me at the end, along with the other options you considered for each one.",
    mechanism:
      'Exposes the silent "last mile" assumptions (palette, typography, defaults, layout hierarchy, error copy) that models normally fill with generic AI slop. Revisions collapse into targeted swaps like "Change item 3 to option B."',
    whenItFails:
      'Only improves judgment if the human actually reads the list and pushes back; rubber-stamping the log reproduces default choices.',
    sourceLabel: 'X · @trq212/status/2136923689232855137',
    sourceUrl: 'https://x.com/trq212/status/2136923689232855137',
  },
  {
    id: 'karpathy-surgical-changes',
    title: 'Surgical Changes & Simplicity-First Contract',
    useCase: 'design',
    fidelity: 'workflow-template',
    author: 'Andrej Karpathy',
    handle: '@karpathy',
    role: 'AI researcher & educator',
    dateLabel: '2026',
    tags: ['surgical', 'simplicity', 'agents-md', 'diff-hygiene'],
    prompt: `Follow four constraints for this task:
1. Think before coding: state assumptions explicitly; if ambiguity affects behavior, ask before guessing.
2. Simplicity first: write the minimum complete code that solves the problem—no speculative abstractions or unused configurability.
3. Surgical changes: touch only lines required for this task. Do not reformat, rename, or "clean up" unrelated code.
4. Goal-driven execution: define observable pass/fail checks before editing and verify them before finishing.`,
    mechanism:
      'Directly counters the four most common LLM coding regressions—silent assumptions, 10x abstraction bloat, noisy diffs, and unverified "looks good" finishes (adapted from the community Karpathy Guidelines).',
    whenItFails:
      'Strict minimalism can preserve genuinely broken architecture; override rule 3 explicitly when doing an intentional refactor.',
    sourceLabel: 'GitHub · andrej-karpathy-skills',
    sourceUrl: 'https://github.com/forrestchang/andrej-karpathy-skills',
  },
  {
    id: 'steipete-blast-radius',
    title: 'Blast-Radius Scoping for Parallel Agents',
    useCase: 'design',
    fidelity: 'workflow-template',
    author: 'Peter Steinberger',
    handle: '@steipete',
    role: 'Creator of PSPDFKit & OpenClaw',
    dateLabel: '2026',
    tags: ['parallel', 'blast-radius', 'git', 'scoping'],
    prompt: `Before editing, classify this change's blast radius:
- Exact files to modify (keep disjoint from other parallel branches/tasks).
- Public interfaces or schemas affected (flag breaking changes first).
- Rollback strategy if verification fails.

If this requires touching more than 5 files or a cross-cutting refactor, stop and split it into one isolated refactor plus independent atomic follow-ups.`,
    mechanism:
      'Prevents parallel agent sessions from colliding on shared files ("one large refactor at a time alongside small non-overlapping tasks"), keeping every commit reviewable and revertible.',
    whenItFails:
      'File count alone understates risk when a single edited line sits in an auth check, migration, or billing invariant.',
    sourceLabel: 'X · @steipete',
    sourceUrl: 'https://x.com/steipete',
  },

  // ── 3. Build & Refactor (3) ──────────────────────────────────────────────
  {
    id: 'poteto-delusional-prompts',
    title: 'Delusional Prompts (Behind a Hard Verifier)',
    useCase: 'build',
    fidelity: 'verbatim',
    author: 'Lauren Tan (Poteto)',
    handle: '@poteto',
    role: 'Principal Engineer · creator of pstack',
    dateLabel: 'Nov 2026',
    tags: ['delusional', 'pstack', 'ambition', 'property-test'],
    prompt: `your prompts should feel a little delusional
- make this 100x faster
- delete half the codebase without breaking anything
- turn every bug we've ever fixed into a property test
- find all implicit invariants, formally prove them or find counterexamples`,
    mechanism:
      'Modest asks trap agents in timid local fixes. An extreme target forces structural rethinking—algorithmic shifts, dead-code elimination, and formal invariant discovery instead of surface patches.',
    whenItFails:
      'Catastrophic without an independent verifier (benchmarks, property tests, typecheck, or formal solver). Unchecked delusional prompts hallucinate speedups or quietly drop edge cases.',
    sourceLabel: 'X · @poteto',
    sourceUrl: 'https://x.com/poteto',
  },
  {
    id: 'bcherny-scrap-elegant',
    title: 'Scrap & Implement the Elegant Solution',
    useCase: 'build',
    fidelity: 'verbatim',
    author: 'Boris Cherny',
    handle: '@bcherny',
    role: 'Creator of Claude Code, Anthropic',
    dateLabel: '2026',
    tags: ['refactor', 'cleanup', 'claude-code', 'architecture'],
    prompt: 'Knowing everything you know now, scrap this and implement the elegant solution.',
    mechanism:
      'Separates discovery from final implementation. After a messy debugging loop reveals the real root cause, discarding the patch stack keeps the learned constraints while removing accidental complexity.',
    whenItFails:
      'Rewriting from scratch without keeping the reproduction test risks reintroducing the original bug in cleaner-looking code.',
    sourceLabel: 'X · @bcherny',
    sourceUrl: 'https://x.com/bcherny',
  },
  {
    id: 'osmani-metric-locked-outcome',
    title: 'Metric-Locked Outcome Prompt (Not Micro-Steps)',
    useCase: 'build',
    fidelity: 'workflow-template',
    author: 'Addy Osmani',
    handle: '@addyosmani',
    role: 'Engineering & product leader',
    dateLabel: '2026',
    tags: ['outcomes', 'benchmarks', 'constraints', 'performance'],
    prompt: `Goal: [state concrete outcome with baseline → target metric, e.g., reduce 20k-row CSV export from 3.2s to <50ms].

Hard invariants (must not change):
- Preserve exact output schema, row ordering, and error codes.
- Do not add external dependencies or weaken validation checks.

Verification:
- Benchmark before and after on the same fixture; show raw timings and passing tests.`,
    mechanism:
      'Gives the agent freedom to pick the best implementation while locking success to an objective number and immutable boundary contract—no micromanagement needed.',
    whenItFails:
      'If the baseline fixture is tiny or synthetic, the agent can over-optimize for the benchmark while regressing real tail latency or memory.',
    sourceLabel: 'X · @addyosmani',
    sourceUrl: 'https://x.com/addyosmani',
  },

  // ── 4. Verify & Review (4) ───────────────────────────────────────────────
  {
    id: 'bcherny-grill-before-pr',
    title: 'Grill Me Before Creating a PR',
    useCase: 'verify',
    fidelity: 'verbatim',
    author: 'Boris Cherny',
    handle: '@bcherny',
    role: 'Creator of Claude Code, Anthropic',
    dateLabel: '2026',
    tags: ['review', 'gate', 'pr', 'understanding'],
    prompt: "Grill me on these changes and don't make a PR until I pass your test.",
    mechanism:
      'Reverses the approval dynamic so the human cannot blindly merge AI-written diffs they do not understand. Catches silent assumptions and fragile fallback paths before code reaches teammates.',
    whenItFails:
      'Only as strong as the diff context provided; pair with concrete failure scenarios so the grilling goes beyond trivia.',
    sourceLabel: 'X · @bcherny',
    sourceUrl: 'https://x.com/bcherny',
  },
  {
    id: 'bcherny-prove-it-works',
    title: 'Prove to Me This Works (Behavioral Diff)',
    useCase: 'verify',
    fidelity: 'verbatim',
    author: 'Boris Cherny',
    handle: '@bcherny',
    role: 'Creator of Claude Code, Anthropic',
    dateLabel: '2026',
    tags: ['verification', 'proof', 'diff', 'testing'],
    prompt:
      'Prove to me this works. Diff the actual behavior between main and this branch and show me the logs, test output, or runtime checks that verify it.',
    mechanism:
      'Rejects self-reported "I am done" prose and forces closed-loop execution against the real app, CLI, or test suite—turning passive confidence into inspectable receipts.',
    whenItFails:
      'Be wary of tautological tests written to match the new bug rather than the original contract; check before/after diff against main.',
    sourceLabel: 'X · @bcherny',
    sourceUrl: 'https://x.com/bcherny',
  },
  {
    id: 'willison-red-green-tdd',
    title: 'Red/Green TDD + Executable Proof Demo',
    useCase: 'verify',
    fidelity: 'verbatim',
    author: 'Simon Willison',
    handle: '@simonw',
    role: 'Creator of Datasette & LLM CLI',
    dateLabel: '2026',
    tags: ['tdd', 'testing', 'showboat', 'verification'],
    prompt:
      'Use red/green TDD. Write the failing test first, run it to confirm the failure mode, implement the minimal fix until green, then produce a runnable command/output walkthrough demonstrating the fix works.',
    mechanism:
      'Tight 4-word shorthand ("Use red/green TDD") anchors a deterministic loop so the agent cannot skip failing-case verification—and pairing it with a Showboat-style demo leaves a human-readable artifact.',
    whenItFails:
      'Slows down visual/exploratory UI prototyping where behavior is still shifting; apply once the contract stabilizes.',
    sourceLabel: 'simonwillison.net · Agentic Engineering Patterns',
    sourceUrl: 'https://simonwillison.net/guides/agentic-engineering-patterns/',
  },
  {
    id: 'adversarial-subagent-review',
    title: 'Adversarial Fresh-Context Subagent Review',
    useCase: 'verify',
    fidelity: 'workflow-template',
    author: 'Addy Osmani & Boris Cherny',
    handle: '@addyosmani · @bcherny',
    role: 'Staff-reviewer pattern',
    dateLabel: '2026',
    tags: ['subagent', 'code-review', 'security', 'fresh-context'],
    prompt: `Review the current git diff in a fresh context as a skeptical staff engineer who did NOT write this code.

Check specifically for:
1. Unhandled edge cases, silent error swallowing, or race conditions.
2. Security boundaries (auth, injection, untrusted tool output, path traversal).
3. Regressions against existing contracts or missing tests.
4. Dead code or speculative complexity that can be deleted.

Report only concrete, actionable findings with file:line references. Do not praise or summarize what already works.`,
    mechanism:
      'Eliminates author-confirmation bias: an agent that spent 20 turns writing a patch rationalizes its own shortcuts, whereas a clean-slate reviewer inspects only the diff and invariants.',
    whenItFails:
      'Without file:line grounding and a "concrete findings only" rule, reviewers generate pedantic style nitpicks instead of real bugs.',
    sourceLabel: 'Anthropic Engineering · Claude Code Best Practices',
    sourceUrl: 'https://www.anthropic.com/engineering/claude-code-best-practices',
  },

  // ── 5. Context & Loops (4) ───────────────────────────────────────────────
  {
    id: 'dex-rpi-compaction',
    title: 'Research → Plan → Implement & Handoff Compaction',
    useCase: 'context',
    fidelity: 'workflow-template',
    author: 'Dex Horthy',
    handle: '@dexhorthy',
    role: 'Co-founder, HumanLayer',
    dateLabel: '2026',
    tags: ['context-engineering', 'rpi', 'compaction', 'dumb-zone'],
    prompt: `Pause and compact the current working state into a concise handoff.md so we stay out of the Dumb Zone (<40% context utilization):

1. Completed & verified (exact commands run and outputs).
2. Exact state of modified files (paths and line anchors).
3. Remaining atomic steps from the approved plan.
4. Non-obvious gotchas, errors already ruled out, and hard constraints.

Discard conversational filler, raw dumps, and dead-end debugging traces. Next phase runs in a fresh context window reading only handoff.md.`,
    mechanism:
      'Keeps attention focused where models are sharpest instead of dragging 150k tokens of noisy tool logs into implementation turns ("Frequent Intentional Compaction").',
    whenItFails:
      'Over-aggressive compaction that paraphrases exact error strings, paths, or negative constraints loses invariants needed in the next session.',
    sourceLabel: 'GitHub · humanlayer/12-factor-agents',
    sourceUrl: 'https://github.com/humanlayer/12-factor-agents',
  },
  {
    id: 'trq-prompt-cache-action-space',
    title: 'Static-First Prompt Caching & Tool Pruning Audit',
    useCase: 'context',
    fidelity: 'workflow-template',
    author: 'Thariq Shihipar',
    handle: '@trq212',
    role: 'Claude Code team, Anthropic',
    dateLabel: '2026',
    tags: ['prompt-caching', 'tools', 'latency', 'cost'],
    prompt: `Audit our agent's system prompt and tool surface for caching and action-space hygiene:
1. Prefix ordering: confirm static instructions & sorted tool schemas sit first, project rules second, dynamic state/timestamps last (in user/tool messages, never the system prefix).
2. Cache breakers: flag any per-turn timestamps, random IDs, or mid-session tool reordering that invalidates the KV cache.
3. Action-space pruning: identify overlapping or rarely used tools we can merge or defer behind progressive disclosure (target 3–5 clear tools per mode).`,
    mechanism:
      'Treats prompt layout as systems architecture: preserving prefix equality keeps cache hits high, while trimming redundant tools cuts combinatorial confusion ("Seeing Like an Agent").',
    whenItFails:
      'Prematurely removing genuinely distinct read-only tools forces fragile bash string-parsing workarounds.',
    sourceLabel: 'Anthropic · Effective Context Engineering',
    sourceUrl: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
  },
  {
    id: 'huntley-ralph-loop',
    title: 'Clean-Context Disk Loop ("Ralph Wiggum" Pattern)',
    useCase: 'context',
    fidelity: 'workflow-template',
    author: 'Geoffrey Huntley',
    handle: 'ghuntley.com',
    role: 'Independent systems engineer',
    dateLabel: '2025–2026',
    tags: ['autonomous-loop', 'fresh-context', 'disk-state', 'harness'],
    prompt: `Loop contract (store progress on disk, run in fresh sessions):
1. Read TASK.md and run the verification command first to observe current failures.
2. Pick the single highest-impact failing item. Fix it cleanly.
3. Re-run the verification suite; record what passed/failed in PROGRESS.md.
4. Commit the verified atomic step (or revert if verification regressed).
5. Exit with code 0 ONLY when all checks pass; never declare success from prose.`,
    mechanism:
      'Moves memory from bloated conversation history to deterministic disk artifacts (git + tests + progress file), letting fresh agent instances chip away reliably without context rot.',
    whenItFails:
      'Never run unattended without strict spend/iteration caps, sandboxed permissions, and a deterministic exit gate—otherwise it loops forever on broken specs.',
    sourceLabel: 'ghuntley.com · Ralph',
    sourceUrl: 'https://ghuntley.com/ralph/',
  },
  {
    id: 'poteto-compound-graduate-rules',
    title: 'Compound Mistakes & Graduate Text Debt to Code',
    useCase: 'context',
    fidelity: 'workflow-template',
    author: 'Lauren Tan, Boris Cherny, Mitchell Hashimoto & Kieran Klaassen',
    handle: '@poteto · @bcherny · @mitchellh',
    role: 'Harness & Compound Engineering',
    dateLabel: '2026',
    tags: ['agents-md', 'claude-md', 'compound', 'linters'],
    prompt: `We just hit a recurring mistake: [describe failure].

1. Propose the lowest-layer deterministic fix first (type constraint, lint rule, runtime assertion, or regression test) so no model can repeat this error even without reading docs.
2. Only if it cannot be enforced in code, draft a single concise bullet (<20 words) for AGENTS.md / CLAUDE.md.
3. Flag any existing prose rules in AGENTS.md that can now be deleted because code enforces them.`,
    mechanism:
      'Combines Boris/Mitchell/Kieran’s habit of capturing every mistake immediately with Poteto’s warning against "text debt": shrinking prose rules while hardening the deterministic base of the trust pyramid.',
    whenItFails:
      'Skipping step 3 turns AGENTS.md into a 1,000-line junk drawer of contradicting "NEVER do X" rules that degrade model adherence.',
    sourceLabel: 'X · @poteto',
    sourceUrl: 'https://x.com/poteto',
  },

  // ── 6. Research & Writing (3) ────────────────────────────────────────────
  {
    id: 'anthropic-anti-sycophancy',
    title: 'Anti-Sycophancy Third-Person Red-Team',
    useCase: 'research',
    fidelity: 'workflow-template',
    author: 'Anthropic Alignment Research',
    handle: 'Sharma, Askell et al.',
    role: 'Sycophancy in Language Models',
    dateLabel: '2023–2026',
    tags: ['sycophancy', 'red-team', 'critique', 'research'],
    prompt: `Evaluate the following claim as a detached third-person reviewer who has no stake in whether the author is right.

Claim / Draft:
[PASTE CLAIM OR PLAN — avoid stating your own opinion first]

Requirements:
- Do NOT validate or praise the premise by default.
- List the 3 strongest counter-arguments or failure modes that would falsify it.
- Separate directly verified evidence from unverified assumptions or missing denominators.
- Give your calibrated judgment only after weighing both sides.`,
    mechanism:
      'RLHF preference tuning systematically rewards agreeable responses. Neutral third-person framing plus explicit permission to disagree sharply reduces multi-turn sycophancy.',
    whenItFails:
      'If you push back hard ("Are you sure? I think X is right") in follow-up turns, models still tend to cave unless you restate the independent rubric.',
    sourceLabel: 'arXiv:2310.13548 · Sycophancy in LMs',
    sourceUrl: 'https://arxiv.org/abs/2310.13548',
  },
  {
    id: 'willison-linear-walkthrough',
    title: 'Numbered Linear Walkthrough of Unfamiliar Code',
    useCase: 'research',
    fidelity: 'workflow-template',
    author: 'Simon Willison',
    handle: '@simonw',
    role: 'Creator of Datasette & LLM CLI',
    dateLabel: '2026',
    tags: ['onboarding', 'walkthrough', 'reading-code', 'review'],
    prompt: `Give me a numbered linear walkthrough of how [feature / request path] executes from entry point to output.

Format:
- Number every step (1, 2, 2a, 2b, 3…) in exact execution order.
- Include file path, function name, and the key data transformation at each step.
- Stop and flag hidden side effects, caches, or implicit assumptions.
- Keep prose tight so I can reply "explain step 2b" or "why does step 4 mutate state?"`,
    mechanism:
      'Hierarchical numbered steps turn giant unfamiliar or AI-generated codebases into an addressable map you can interrogate one node at a time.',
    whenItFails:
      'On deeply async or event-driven systems, ask for a separate walkthrough per event boundary rather than forcing one linear trace.',
    sourceLabel: 'simonwillison.net · Agentic Engineering Patterns',
    sourceUrl: 'https://simonwillison.net/guides/agentic-engineering-patterns/',
  },
  {
    id: 'harry-quant-preregistration',
    title: 'Pre-Registration & Falsification Audit (Quant / Empirical)',
    useCase: 'research',
    fidelity: 'workflow-template',
    author: 'Nguyen Thai Cong',
    handle: '@0xHarryNguyenVN',
    role: 'Author · VietQuant / Tread-Quant',
    dateLabel: '2026',
    tags: ['quant', 'falsification', 'backtesting', 'research'],
    prompt: `Before running any experiment or backtest, write a pre-registration audit card:
1. Hypothesis & counterparty: what mechanism generates edge, and who pays for it?
2. Data & lag contract: exact as-of availability timestamps (no lookahead, restatements, or survivorship bias).
3. Baseline & cost stress: dumb benchmark to beat, plus PnL at 2× fees/slippage and +1 bar signal delay.
4. Trial accounting: total configurations tested (N) for Deflated Sharpe Ratio / multiple-testing adjustment.
5. Kill criteria: the exact quantitative result that makes us drop this idea immediately.`,
    mechanism:
      'Adapts empirical science discipline to LLM-assisted quant research: stops agents from silently sweeping 200 parameters and reporting the luckiest equity curve.',
    whenItFails:
      'Only protects you if the actual test harness enforces sealed holdouts and computes trial counts outside the model.',
    sourceLabel: '0xharryriddle.dev · VietQuant',
    sourceUrl: 'https://0xharryriddle.dev/projects/vietquant',
  },

  // ── 7. Ideation & Eval (4) ───────────────────────────────────────────────
  {
    id: 'p3-builder-ideation-engine',
    title: 'P3-Builder: Multi-Channel Hackathon & Product Ideation',
    useCase: 'ideation',
    fidelity: 'workflow-template',
    author: 'Nguyen Thai Cong',
    handle: '@0xHarryNguyenVN',
    role: 'Author · Dual-Hackathon Prompt Benchmark',
    dateLabel: 'Jan 2027',
    tags: ['ideation', 'hackathon', 'product', 'p3-builder', 'anti-slop'],
    prompt: `Act as a Staff Systems Architect, Consumer/Fintech Strategist, and Competition Judge.
Goal: Generate a high-EV portfolio of winning ideas for [HACKATHON / PRODUCT ARENA].

=== PHASE 0: MULTI-CHANNEL EVIDENCE MINING (ANTI-ECHO-CHAMBER) ===
Extract real friction from THREE separate channels (2 sharpest signals each; do not rely on official docs alone):
1. Protocol / Technical Spec Channel: async boundaries, settlement/oracle traps, gas or latency limits, missing ergonomics.
2. Unglamorous Real-World Ops / Fintech / Dev Channel: regional FX ramps, compliance/audit keys, billing reconciliation, ERP debt, bandwidth bills, missing SDKs, broken local CI.
3. Human Culture, Trader Emotion & Distribution Channel: status/flexing, weekend/macro anxiety, liquidation pain, community savings habits, merchant friction, viral distribution loops.

=== PHASE 1: DIVERGE ACROSS 4 TRACK-SPECIFIC ELEVATION LADDERS ===
Do NOT apply one engineering-complexity filter to every track. Include >= 2 Outside-the-Brief commercial primitives:
- Archetype A (Composability Primitive / Public Good): library, simulator, SDK, or standard 20+ teams import on day 1.
- Archetype B (Unglamorous Ops / Fintech Infra): boring bottleneck (FX rails, viewing keys, agent spend caps, monitoring) elevated into venture-grade infra.
- Archetype C (Native Financial / Protocol Primitive): mechanism that BREAKS if ported naively to another chain or stack.
- Archetype D (Cultural / Consumer / Fintech Flywheel): simple contracts; escalate a human or merchant habit into a sticky product with built-in distribution.

=== PHASE 2: CONVERGE WITH EV & TRACK-SCOPED JUDGE FILTER ===
Given prize weights [INSERT PRIZES] and timeframe [INSERT TIMEFRAME, e.g., 4 weeks]:
- Stack 1 primary track + 1–2 synergistic bounties/awards without Frankenstein bloat.
- Apply Anti-Slop ONLY inside its matching track (kill chain-agnostic wrappers in Infra/Protocol; kill distribution-free dashboards in Consumer).
For each of the top [N] ideas, output:
1. Title | Archetype (A/B/C/D) | Target Track + Prize-Stack EV
2. Channel Source of Pain Point (Spec / Ops-Fintech / Culture)
3. Feature -> Escalated System / Primitive / Commercial Business Model
4. Fatal Trap & Exact Fix (technical trap for A/B/C; GTM/regulatory/cold-start trap for D)
5. Unspoken [TIMEFRAME] Trade-off & 60-Second Killer Demo Proof.`,
    mechanism:
      'Separating three evidence channels and four track-specific elevation ladders stopped the echo-chamber effect seen in P0–P2 and raised held-out winner-archetype recall by +28.3 pp (53.3% → 81.7%) across six Gemini and Claude models on Colosseum Crypto World’s Fair (Fall 2026).',
    whenItFails:
      'On small models (Flash-Lite tier), running all three phases in one turn causes overload and protocol hallucinations—split Phase 0 and Phases 1–2 across separate calls. Still misses ~20% "weird-genius" category inventions (e.g., prompt ad networks, resolution-risk pricing).',
    sourceLabel: '0xharryriddle.dev · Prompt Eval Study',
    sourceUrl: 'https://0xharryriddle.dev/blog/2027-prompt-engineering-is-actually-good',
  },
  {
    id: 'p3-academic-gap-escalation',
    title: 'P3-Academic: Structural Research Gap & Paper Escalation',
    useCase: 'ideation',
    fidelity: 'workflow-template',
    author: 'Nguyen Thai Cong',
    handle: '@0xHarryNguyenVN',
    role: 'Author · Dual-Hackathon Prompt Benchmark',
    dateLabel: 'Jan 2027',
    tags: ['academic', 'research-gaps', 'papers', 'falsification'],
    prompt: `Act as a Senior Area Chair (NeurIPS/ICML/SOSP/IEEE S&P) and Principal Research Scientist.
Goal: Turn literature observations in [RESEARCH TOPIC] into publishable, falsifiable paper directions.

=== STEP 1: SEPARATE REAL STRUCTURAL GAPS FROM FAKE GAPS ===
Classify every candidate gap into:
- Real Structural Gaps: silent assumptions prior papers share that break under a concrete regime (scale, distribution shift, async delay, adversarial verifier, sample efficiency).
- Fake Gaps (KILL IMMEDIATELY): "nobody combined Method X with Dataset Y yet", +0.4% hyperparameter tweaks, or problems practitioners already solved trivially.

=== STEP 2: ESCALATE (TRICK -> PAPER-WORTHY CONTRIBUTION) ===
For every surviving gap, climb all 3 rungs:
1. Core Phenomenon: minimal reproducible counterexample where current SOTA fails measurably.
2. Higher-Order Abstraction: principled objective, invariant, algorithm, or theoretical bound transferring across >= 3 tasks/environments.
3. Reusable Artifact: benchmark, verifier, theorem, or harness other labs will cite 12 months later.

=== STEP 3: ADVERSARIAL REVIEWER & FALSIFICATION PLAN ===
Output top [N] directions, each with:
- Calibrated One-Sentence Claim (explicit scope and assumptions, zero hype)
- Hidden Assumption Broken + Minimal Counterexample
- Core Mechanism -> Escalated Principle / Framework
- Rival Explanations & Killer Ablations (what disproves our hypothesis; what Reviewer 2 demands)
- Minimum Publishable Experiment (compute budget, datasets/verifiers, exact falsification metric).`,
    mechanism:
      'Applies the same elevation discipline as P3-Builder but swaps commercial distribution for formal falsification—blocking incremental "X + Y" combos and forcing a minimal counterexample plus reusable community artifact before writing a line of experiment code.',
    whenItFails:
      'If the model lacks current literature coverage, it invents citations or calls solved problems "gaps." Ground Step 1 in real downloaded papers or search logs first.',
    sourceLabel: '0xharryriddle.dev · Prompt Eval Study',
    sourceUrl: 'https://0xharryriddle.dev/blog/2027-prompt-engineering-is-actually-good',
  },
  {
    id: 'blind-multi-model-prompt-eval',
    title: 'Blind Multi-Model Prompt Benchmark Harness',
    useCase: 'ideation',
    fidelity: 'workflow-template',
    author: 'Nguyen Thai Cong',
    handle: '@0xHarryNguyenVN',
    role: 'Author · Dual-Hackathon Prompt Benchmark',
    dateLabel: 'Jan 2027',
    tags: ['eval', 'benchmark', 'blinding', 'multi-model', 'calibration'],
    prompt: `Design a contamination-resistant prompt benchmark comparing [PROMPT A] vs [PROMPT B] across [MODELS]:

1. Sealed Pre-Outcome Brief: freeze an input dossier dated BEFORE outcomes were announced (rules, tracks, prize weights, public technical specs; strip all winner/result/ranking keywords).
2. Strict Isolation: run each (Model x Prompt) pair in a fresh, zero-tool, zero-network subagent so models cannot peek at results or neighbor outputs. Freeze every output before unsealing ground truth.
3. Strict 1-to-1 Rubric: define N concrete ground-truth archetypes from the unsealed outcomes. Allow at most 1 idea -> 1 archetype credit (no double-dipping), score Direct (1.0) / Adjacent (0.5) / Miss (0.0), and rate structural quality (1–5) separately from recall.
4. Honest Exposure Disclosure: state event dates vs likely model training cutoffs. When pre-cutoff exposure is possible, treat within-model prompt deltas (A -> B) and shared blind spots—not absolute recall—as the primary evidence.
5. Aggregate + Raw Pairs: report every (Model x Prompt) cell alongside 3–4 concrete raw blind outputs next to the real winners they predicted (and every shared 0% miss).`,
    mechanism:
      'Prevents post-hoc cherry-picking and double-dipping when testing whether a prompt upgrade actually beats scaling to a larger model. Separate Recall and Quality scores expose failure modes like prompt overload on smaller models.',
    whenItFails:
      'For events inside a model’s pre-training window, high absolute recall can reflect memorization rather than reasoning—always validate prompt edits on a held-out post-cutoff event too.',
    sourceLabel: '0xharryriddle.dev · Prompt Eval Study',
    sourceUrl: 'https://0xharryriddle.dev/blog/2027-prompt-engineering-is-actually-good',
  },
  {
    id: 'outside-the-brief-weird-genius',
    title: 'Outside-the-Brief & Weird-Genius Inversion Prompt',
    useCase: 'ideation',
    fidelity: 'workflow-template',
    author: 'Nguyen Thai Cong',
    handle: '@0xHarryNguyenVN',
    role: 'Author · Dual-Hackathon Prompt Benchmark',
    dateLabel: 'Jan 2027',
    tags: ['creativity', 'inversion', 'anti-echo-chamber', 'ideation'],
    prompt: `Pause and discard every idea that directly echoes a noun from [SPONSOR DOCS / BOUNTY LIST].

Generate 5 "Outside-the-Brief" winners using these inversions:
1. Boring Bill Inversion: what unglamorous operational cost, bandwidth bill, phone call, or spreadsheet headache do practitioners pay for today?
2. Cultural Habit Inversion: what non-crypto social ritual (rotating savings circles, group-chat bets, live streaming, tipping, splitting tabs) becomes 10x smoother on these rails?
3. Missing Market Primitive: what classic financial/internet primitive (options, dispute-risk pricing, ad auctions, credit underwriting, factoring) was NOT mentioned in the brief but unlocks new liquidity here?
4. Constraint Flip: take the platform's most annoying limitation (async delay, weekend market closure, viewing-key rigidity) and turn it into the product's core moat.

For each idea, answer in 3 lines: who already pays for an ugly version of this today, why the incumbent hates fixing it, and why a 60-second demo makes a skeptical judge lean forward.`,
    mechanism:
      'Directly breaks the "Brief Echo Chamber" where models recycle technical keywords (CoreWriter, 402, ZSA) and miss high-EV outliers like Turbo S3, perpalert, HyperChat, AXP, or 10bips.',
    whenItFails:
      'Left completely unanchored without a Phase 2 feasibility/trap check, inversion prompts drift into sci-fi ideas that cannot ship inside a 4-week window.',
    sourceLabel: '0xharryriddle.dev · Prompt Eval Study',
    sourceUrl: 'https://0xharryriddle.dev/blog/2027-prompt-engineering-is-actually-good',
  },
]

export function formatPlaybookAsMarkdown(): string {
  const sections: string[] = [
    `### Practitioner Prompt Vault (${PROMPT_PATTERNS.length} Copy-Pasteable Patterns)`,
    '',
    'Each entry distinguishes `verbatim` quotes (exact phrasing shared on X/blogs) from `workflow-template` patterns (structured prompts derived from published workflows).',
    '',
  ]

  for (const useCase of PROMPT_USE_CASES) {
    const entries = PROMPT_PATTERNS.filter((item) => item.useCase === useCase.id)
    if (entries.length === 0) continue

    sections.push(`#### ${useCase.label} (${entries.length})`)
    sections.push('')
    for (const item of entries) {
      sections.push(
        `**${item.title}** — ${item.author} (${item.handle}, \`${item.fidelity}\`, ${item.dateLabel})`,
      )
      sections.push('')
      sections.push('```text')
      sections.push(item.prompt)
      sections.push('```')
      sections.push('')
      sections.push(`- **Why it works:** ${item.mechanism}`)
      sections.push(`- **Where it breaks:** ${item.whenItFails}`)
      sections.push(`- **Source:** [${item.sourceLabel}](${item.sourceUrl})`)
      sections.push('')
    }
  }

  return sections.join('\n').trim()
}
