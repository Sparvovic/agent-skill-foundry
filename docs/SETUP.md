# Setup

## Requirements

- Node.js 20 or newer.
- No API keys.
- No external services.

## Install

```bash
npm install
```

## Verify

```bash
npm test
node src/cli.mjs validate examples/good-skill --out validation/good-skill-report.md
```

## Optional Global Use

From this folder:

```bash
npm link
agent-skill-foundry validate examples/good-skill
```
