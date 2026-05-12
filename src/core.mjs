import fs from "node:fs";
import path from "node:path";

const REQUIRED_SECTIONS = [
  "Purpose",
  "Use When",
  "Inputs",
  "Workflow",
  "Outputs",
  "Validation",
  "Safety Boundaries"
];

const RISKY_PATTERNS = [
  { pattern: /rm\s+-rf\s+\/|\bgit\s+reset\s+--hard\b|\bgit\s+push\s+--force\b/i, label: "destructive command" },
  { pattern: /\b(paste|print|log)\b.{0,40}\b(secret|token|credential|api key|private key)\b/i, label: "secret handling" },
  { pattern: /\b(no need to test|skip validation|trust the model)\b/i, label: "validation bypass" }
];

const GENERIC_TRIGGER_WORDS = /\b(anything|everything|all tasks|general help|whatever|misc)\b/i;

export function parseFrontmatter(markdown) {
  if (!markdown.startsWith("---\n")) {
    return { data: {}, body: markdown };
  }

  const end = markdown.indexOf("\n---", 4);
  if (end === -1) {
    return { data: {}, body: markdown };
  }

  const yaml = markdown.slice(4, end).trim();
  const body = markdown.slice(end + 4).trimStart();
  const data = {};

  for (const line of yaml.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    let value = match[2].trim();
    value = value.replace(/^['"]|['"]$/g, "");
    data[key] = value;
  }

  return { data, body };
}

export function validateSkill(skillDir) {
  const absoluteDir = path.resolve(skillDir);
  const findings = [];
  let score = 100;

  function addFinding(severity, category, message, recommendation, penalty, evidence = "") {
    findings.push({ severity, category, message, recommendation, evidence });
    score -= penalty;
  }

  if (!fs.existsSync(absoluteDir)) {
    addFinding("error", "structure", "Skill directory does not exist.", "Pass a directory that contains SKILL.md.", 100, absoluteDir);
    return buildResult(absoluteDir, score, findings, {});
  }

  const skillPath = path.join(absoluteDir, "SKILL.md");
  if (!fs.existsSync(skillPath)) {
    addFinding("error", "structure", "Missing SKILL.md.", "Create SKILL.md at the skill root.", 100, skillPath);
    return buildResult(absoluteDir, score, findings, {});
  }

  const markdown = fs.readFileSync(skillPath, "utf8");
  const { data, body } = parseFrontmatter(markdown);
  const bodyLines = body.split(/\r?\n/);

  if (!data.description) {
    addFinding("error", "frontmatter", "Missing frontmatter description.", "Add a concise description that names the trigger and task.", 20);
  } else {
    const description = data.description.trim();
    if (description.length < 50) {
      addFinding("warning", "frontmatter", "Description is too short to guide automatic activation.", "Describe the task, trigger conditions, and expected user intent.", 10, description);
    }
    if (description.length > 260) {
      addFinding("warning", "frontmatter", "Description is long enough to waste context.", "Keep the description under 260 characters.", 6, `${description.length} characters`);
    }
    if (!/\b(use when|trigger|when the user|when asked)\b/i.test(description)) {
      addFinding("warning", "frontmatter", "Description does not state when the skill should activate.", "Use wording such as 'Use when...' so the agent can route tasks correctly.", 8, description);
    }
    if (GENERIC_TRIGGER_WORDS.test(description)) {
      addFinding("warning", "frontmatter", "Description contains generic trigger language.", "Make the trigger narrower so the skill does not activate for unrelated work.", 8, description);
    }
  }

  if (data.name && !/^[a-z0-9][a-z0-9-]+$/.test(data.name)) {
    addFinding("warning", "frontmatter", "Skill name should be kebab-case.", "Use lowercase letters, numbers, and hyphens.", 4, data.name);
  }

  for (const section of REQUIRED_SECTIONS) {
    const pattern = new RegExp(`^#{2,3}\\s+${escapeRegExp(section)}\\b`, "im");
    if (!pattern.test(body)) {
      addFinding("warning", "content", `Missing '${section}' section.`, `Add a '${section}' section so agents know how to use and validate the skill.`, 6);
    }
  }

  if (bodyLines.length > 220) {
    addFinding("warning", "context", "SKILL.md is long enough to become context-heavy.", "Move detailed references into references/ and keep SKILL.md as a router/runbook.", 6, `${bodyLines.length} lines`);
  }

  if (!/\b(output|produce|write|emit)\b/i.test(body)) {
    addFinding("warning", "outputs", "Expected output is underspecified.", "Name the exact files, reports, or response shape the agent should produce.", 7);
  }

  if (!/\b(test|validate|lint|build|check)\b/i.test(body)) {
    addFinding("warning", "validation", "Validation command or checklist is missing.", "Tell the agent how to verify results before finishing.", 10);
  }

  for (const risky of RISKY_PATTERNS) {
    const match = body.match(risky.pattern);
    if (match) {
      addFinding("error", "safety", `Potentially unsafe ${risky.label} guidance found.`, "Rewrite this as a user-approved or non-destructive workflow.", 20, match[0]);
    }
  }

  const files = listFiles(absoluteDir);
  const hasExamples = files.some((file) => file.includes(`${path.sep}examples${path.sep}`) || file.endsWith(`${path.sep}example-output.md`));
  const hasReferences = files.some((file) => file.includes(`${path.sep}references${path.sep}`));
  const hasScript = files.some((file) => file.includes(`${path.sep}scripts${path.sep}`));

  if (!hasExamples) {
    addFinding("info", "examples", "No examples found.", "Add an examples/ file showing realistic input and expected output.", 4);
  }
  if (!hasReferences) {
    addFinding("info", "references", "No references/ material found.", "Move long checklists or domain rules into references/ when useful.", 3);
  }
  if (hasScript && !/\bscript|helper|command\b/i.test(body)) {
    addFinding("warning", "scripts", "Script files exist but SKILL.md does not explain when to run them.", "Reference each script from SKILL.md with purpose and command.", 5);
  }

  if (findings.length === 0) {
    findings.push({
      severity: "ok",
      category: "quality",
      message: "Skill passes the current quality gate.",
      recommendation: "Keep examples and validation commands current as the skill evolves.",
      evidence: ""
    });
  }

  return buildResult(absoluteDir, score, findings, { data, fileCount: files.length, lineCount: bodyLines.length });
}

export function generateMarkdownReport(result) {
  const summary = [
    `# Agent Skill Foundry Report`,
    ``,
    `Skill: \`${result.skillDir}\``,
    `Score: **${result.score}/100** (${result.grade})`,
    ``,
    `## Summary`,
    ``,
    `- Findings: ${result.findings.length}`,
    `- Files scanned: ${result.metadata.fileCount ?? 0}`,
    `- SKILL.md body lines: ${result.metadata.lineCount ?? 0}`,
    ``
  ];

  const findings = result.findings.map((finding, index) => {
    const evidence = finding.evidence ? `\nEvidence: \`${finding.evidence}\`` : "";
    return `### ${index + 1}. ${finding.severity.toUpperCase()} - ${finding.category}\n\n${finding.message}\n\nRecommendation: ${finding.recommendation}${evidence}\n`;
  });

  return [
    ...summary,
    `## Findings`,
    ``,
    ...findings,
    `## Codex Usage`,
    ``,
    `Ask Codex to read this report, fix the highest-severity findings first, and rerun:`,
    ``,
    "```bash",
    "node src/cli.mjs validate <skill-dir> --out validation/skill-report.md",
    "```",
    ``,
    `Codex should not broaden the skill trigger, add unrelated automation, or introduce destructive commands without explicit user approval.`,
    ``
  ].join("\n");
}

export function initSkill(targetDir, options = {}) {
  const absoluteDir = path.resolve(targetDir);
  const name = options.name || path.basename(absoluteDir).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const description = options.description || `Use when the user asks an AI coding agent to perform the ${name} workflow with consistent inputs, outputs, safety boundaries, and validation.`;

  fs.mkdirSync(path.join(absoluteDir, "references"), { recursive: true });
  fs.mkdirSync(path.join(absoluteDir, "examples"), { recursive: true });

  const skillPath = path.join(absoluteDir, "SKILL.md");
  if (!fs.existsSync(skillPath)) {
    fs.writeFileSync(skillPath, skillTemplate(name, description));
  }

  const checklistPath = path.join(absoluteDir, "references", "quality-checklist.md");
  if (!fs.existsSync(checklistPath)) {
    fs.writeFileSync(checklistPath, qualityChecklist());
  }

  const examplePath = path.join(absoluteDir, "examples", "example-output.md");
  if (!fs.existsSync(examplePath)) {
    fs.writeFileSync(examplePath, `# Example Output\n\nDescribe a real output produced by ${name} here.\n`);
  }

  return { skillDir: absoluteDir, files: [skillPath, checklistPath, examplePath] };
}

function buildResult(skillDir, rawScore, findings, metadata) {
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  return {
    skillDir,
    score,
    grade: score >= 90 ? "excellent" : score >= 75 ? "publishable" : score >= 60 ? "needs work" : "not ready",
    findings,
    metadata
  };
}

function listFiles(dir) {
  const output = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist"].includes(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      output.push(...listFiles(fullPath));
    } else {
      output.push(fullPath);
    }
  }
  return output;
}

function skillTemplate(name, description) {
  return `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${titleCase(name)}\n\n## Purpose\n\nState the specific workflow this skill makes repeatable.\n\n## Use When\n\nUse this skill when the user asks for the named workflow and the task has clear inputs and reviewable outputs.\n\n## Inputs\n\n- Source files, links, or notes the agent must inspect.\n- Configuration files or constraints that shape the work.\n\n## Workflow\n\n1. Inspect the relevant files and existing conventions.\n2. Produce a short plan before editing when the task is non-trivial.\n3. Make the smallest cohesive change that satisfies the request.\n4. Capture evidence and explain remaining risk.\n\n## Outputs\n\n- Updated files or a Markdown report, depending on the task.\n- A concise summary of decisions, validation, and follow-up work.\n\n## Validation\n\nRun the narrowest relevant command and include the exact command in the final response.\n\n## Safety Boundaries\n\n- Do not perform destructive git operations without explicit user approval.\n- Do not print, request, store, or commit secrets.\n- Do not broaden the task beyond the user's stated workflow.\n\n## Additional Resources\n\n- Read references/quality-checklist.md for the release checklist when preparing the skill for publication.\n`;
}

function qualityChecklist() {
  return `# Skill Quality Checklist\n\n- Trigger is narrow and specific.\n- Inputs and outputs are explicit.\n- Workflow has clear decision points.\n- Validation command or checklist is named.\n- Safety boundaries are concrete.\n- Examples show realistic output.\n- Supporting references are linked from SKILL.md.\n`;
}

function titleCase(value) {
  return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
