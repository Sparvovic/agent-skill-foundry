# Architecture

Agent Skill Foundry is intentionally small.

## Components

- `src/cli.mjs`: command-line interface and argument parsing.
- `src/core.mjs`: frontmatter parsing, skill validation, scoring, report generation, and scaffold creation.
- `tests/core.test.mjs`: regression tests for good, bad, generated, and report output paths.

## Validation Model

The validator checks:

- `SKILL.md` exists.
- Frontmatter description is specific enough for routing.
- Recommended sections are present.
- Outputs and validation are explicit.
- Examples and references exist when useful.
- Risky guidance is flagged.

The score starts at 100 and subtracts weighted penalties. A score of 75 or higher is considered publishable for the MVP.

## Design Choices

- No runtime dependencies: keeps the tool easy to audit and run inside agent sandboxes.
- Markdown heuristics over strict parsing: skills are mostly prose, so findings should guide maintainers rather than pretend to prove correctness.
- Local-first reports: generated Markdown can be committed, attached to PRs, or pasted into Codex prompts.
