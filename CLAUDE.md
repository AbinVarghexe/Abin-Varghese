## Project rules

- **Read `agent.md` first.** It holds the binding agent rules: stack, commands, coding rules, guardrails, definition of done, and when to use subagents.
- **Read `design.md` before any UI change.** It is the binding design system (mono + one blue + characters). Update it in the same change when tokens or rules change.
- After every major change, run `graphify update .` (git hooks also rebuild it after commits, checkouts, merges and rebases).

## graphify

A knowledge graph of this repo lives in `graphify-out/` (git-ignored, scoped by `.graphifyignore`). The full token rules are in `agent.md` §3.

- Query the graph before any grep, search or source-file read, and put this rule in every subagent prompt that explores code.
- Cheapest first: `graphify def|callers|callees|importers|outline NAME`, then `graphify query "<question>"`, `graphify path "<A>" "<B>"` or `graphify explain "<concept>"`. For Markdown, `graphify section "<heading>"`.
- Read only the lines those commands point to. Never read `graph.json` or `graph.html`; open `GRAPH_REPORT.md` only for a broad architecture review.
- After modifying code, run `graphify update .` (AST-only, no API cost).
