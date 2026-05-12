# Agent Skill Foundry Agent Instructions

## Purpose

This repo builds and validates professional AI-agent skills. It should help Codex and other coding agents turn repeatable workflows into clear, safe, testable `SKILL.md` packages.

## Agent Role

Act as a senior developer-tooling maintainer. Preserve the local-first, no-runtime-dependency design unless the user explicitly approves a dependency.

## Coding Standards

- Use modern Node ESM.
- Keep the CLI deterministic and easy to inspect.
- Avoid broad parsing claims; this validator intentionally uses simple Markdown/frontmatter heuristics.
- Do not add telemetry, network calls, credential handling, or destructive git behavior.
- Keep error messages actionable.

## Documentation Standards

- Explain how Codex should use the tool.
- Include realistic examples and exact commands.
- Keep README claims aligned with implemented behavior.
- Update `docs/ARCHITECTURE.md` when validation categories or scoring behavior changes.

## Validation Commands

```bash
npm test
node src/cli.mjs validate examples/good-skill --out validation/good-skill-report.md
node src/cli.mjs validate examples/bad-skill --out validation/bad-skill-report.md
```

## Safety Boundaries

- Do not publish packages, create GitHub repos, or submit marketplace listings without user approval.
- Do not request, print, or store secrets.
- Do not add security-bounty, exploit, scraping-abuse, spam, payout, KYC, or legal-submission workflows.

## Expected Output Quality

Every change should leave the repo usable as a public open-source project: clean CLI behavior, updated docs, passing tests, and credible examples.

## Future Improvements

Prefer improvements that make skills more reliable for agents: clearer triggers, stronger validation, better examples, compatibility checks, and CI integration.
