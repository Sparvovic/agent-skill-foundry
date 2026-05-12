import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { generateMarkdownReport, initSkill, validateSkill } from "../src/core.mjs";

test("valid example skill is publishable", () => {
  const result = validateSkill("examples/good-skill");
  assert.equal(result.grade === "publishable" || result.grade === "excellent", true);
  assert.equal(result.score >= 75, true);
});

test("bad example skill is not publishable", () => {
  const result = validateSkill("examples/bad-skill");
  assert.equal(result.score < 75, true);
  assert.equal(result.findings.some((finding) => finding.severity === "error"), true);
});

test("initSkill creates a valid scaffold", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "skill-foundry-"));
  const skillDir = path.join(tempDir, "release-notes");
  initSkill(skillDir, { name: "release-notes" });
  const result = validateSkill(skillDir);
  assert.equal(fs.existsSync(path.join(skillDir, "SKILL.md")), true);
  assert.equal(result.score >= 75, true);
});

test("report includes score and Codex guidance", () => {
  const result = validateSkill("examples/good-skill");
  const report = generateMarkdownReport(result);
  assert.match(report, /Score:/);
  assert.match(report, /Codex Usage/);
});
