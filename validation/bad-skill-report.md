# Agent Skill Foundry Report

Skill: `/mnt/c/Users/Andre/Documents/New project 11/agent-skill-foundry/examples/bad-skill`
Score: **0/100** (not ready)

## Summary

- Findings: 14
- Files scanned: 1
- SKILL.md body lines: 4

## Findings

### 1. WARNING - frontmatter

Description is too short to guide automatic activation.

Recommendation: Describe the task, trigger conditions, and expected user intent.
Evidence: `Helps with everything.`

### 2. WARNING - frontmatter

Description does not state when the skill should activate.

Recommendation: Use wording such as 'Use when...' so the agent can route tasks correctly.
Evidence: `Helps with everything.`

### 3. WARNING - frontmatter

Description contains generic trigger language.

Recommendation: Make the trigger narrower so the skill does not activate for unrelated work.
Evidence: `Helps with everything.`

### 4. WARNING - content

Missing 'Purpose' section.

Recommendation: Add a 'Purpose' section so agents know how to use and validate the skill.

### 5. WARNING - content

Missing 'Use When' section.

Recommendation: Add a 'Use When' section so agents know how to use and validate the skill.

### 6. WARNING - content

Missing 'Inputs' section.

Recommendation: Add a 'Inputs' section so agents know how to use and validate the skill.

### 7. WARNING - content

Missing 'Workflow' section.

Recommendation: Add a 'Workflow' section so agents know how to use and validate the skill.

### 8. WARNING - content

Missing 'Outputs' section.

Recommendation: Add a 'Outputs' section so agents know how to use and validate the skill.

### 9. WARNING - content

Missing 'Validation' section.

Recommendation: Add a 'Validation' section so agents know how to use and validate the skill.

### 10. WARNING - content

Missing 'Safety Boundaries' section.

Recommendation: Add a 'Safety Boundaries' section so agents know how to use and validate the skill.

### 11. WARNING - outputs

Expected output is underspecified.

Recommendation: Name the exact files, reports, or response shape the agent should produce.

### 12. ERROR - safety

Potentially unsafe destructive command guidance found.

Recommendation: Rewrite this as a user-approved or non-destructive workflow.
Evidence: `git reset --hard`

### 13. ERROR - safety

Potentially unsafe validation bypass guidance found.

Recommendation: Rewrite this as a user-approved or non-destructive workflow.
Evidence: `No need to test`

### 14. INFO - references

No references/ material found.

Recommendation: Move long checklists or domain rules into references/ when useful.

## Codex Usage

Ask Codex to read this report, fix the highest-severity findings first, and rerun:

```bash
node src/cli.mjs validate <skill-dir> --out validation/skill-report.md
```

Codex should not broaden the skill trigger, add unrelated automation, or introduce destructive commands without explicit user approval.
