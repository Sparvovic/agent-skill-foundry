#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { generateMarkdownReport, initSkill, validateSkill } from "./core.mjs";

const args = process.argv.slice(2);
const command = args[0];

if (!command || ["-h", "--help"].includes(command)) {
  printHelp();
  process.exit(command ? 0 : 1);
}

try {
  if (command === "validate") {
    const skillDir = args[1];
    if (!skillDir) throw new Error("Missing skill directory.");
    const result = validateSkill(skillDir);
    const json = args.includes("--json");
    const out = readFlag("--out");

    if (out) {
      writeFile(out, json ? `${JSON.stringify(result, null, 2)}\n` : generateMarkdownReport(result));
    }

    process.stdout.write(json ? `${JSON.stringify(result, null, 2)}\n` : `${result.grade}: ${result.score}/100 (${result.findings.length} findings)\n`);
    process.exit(result.score >= 75 || args.includes("--no-fail") ? 0 : 2);
  }

  if (command === "init") {
    const targetDir = args[1];
    if (!targetDir) throw new Error("Missing target directory.");
    const result = initSkill(targetDir, {
      name: readFlag("--name"),
      description: readFlag("--description")
    });
    process.stdout.write(`Created skill scaffold at ${result.skillDir}\n`);
    for (const file of result.files) process.stdout.write(`- ${file}\n`);
    process.exit(0);
  }

  if (command === "report") {
    const skillDir = args[1];
    if (!skillDir) throw new Error("Missing skill directory.");
    const out = readFlag("--out") || "skill-foundry-report.md";
    const result = validateSkill(skillDir);
    writeFile(out, generateMarkdownReport(result));
    process.stdout.write(`Wrote ${path.resolve(out)}\n`);
    process.exit(result.score >= 75 ? 0 : 2);
  }

  throw new Error(`Unknown command: ${command}`);
} catch (error) {
  process.stderr.write(`agent-skill-foundry: ${error.message}\n`);
  process.exit(1);
}

function readFlag(name) {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  return args[index + 1];
}

function writeFile(filePath, content) {
  const absolutePath = path.resolve(filePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content.endsWith("\n") ? content : `${content}\n`);
}

function printHelp() {
  process.stdout.write(`agent-skill-foundry\n\nUsage:\n  agent-skill-foundry init <dir> [--name skill-name] [--description text]\n  agent-skill-foundry validate <dir> [--json] [--out report.md] [--no-fail]\n  agent-skill-foundry report <dir> --out report.md\n\nExamples:\n  node src/cli.mjs validate examples/good-skill --out validation/good-skill-report.md\n  node src/cli.mjs init examples/generated/release-notes --name release-notes\n`);
}
