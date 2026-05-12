# Usage

## Validate a Skill

```bash
node src/cli.mjs validate path/to/skill --out validation/skill-report.md
```

Use `--json` for machine-readable output:

```bash
node src/cli.mjs validate path/to/skill --json
```

## Scaffold a Skill

```bash
node src/cli.mjs init skills/repo-onboarding --name repo-onboarding
```

The scaffold creates:

- `SKILL.md`
- `references/quality-checklist.md`
- `examples/example-output.md`

## Report-Only Command

```bash
node src/cli.mjs report examples/good-skill --out validation/report.md
```

## AI Agent Usage

Codex should:

- Read `AGENTS.md` and this file first.
- Run validation before and after edits.
- Fix highest-severity findings first.
- Keep triggers narrow and output expectations explicit.

Codex should not:

- Add broad "use for anything" triggers.
- Add destructive git guidance.
- Add claims that cannot be validated by the current CLI.
