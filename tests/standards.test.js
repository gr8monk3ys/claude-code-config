const { test } = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { spawnSync } = require("child_process");

const HOOK = path.join(__dirname, "..", "hooks", "standards.js");
const run = (env) =>
  spawnSync("node", [HOOK], { input: "{}", encoding: "utf8", env: { ...process.env, ...env } });

test("adds the standards to the session context", () => {
  const r = run({ CLAUDE_SKIP_STANDARDS: "" });
  assert.strictEqual(r.status, 0);
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, "SessionStart");
  for (const skill of ["plan-first", "prove-it"]) assert.match(out.additionalContext, new RegExp(skill));
});

test("CLAUDE_SKIP_STANDARDS=1 prints nothing", () => {
  const r = run({ CLAUDE_SKIP_STANDARDS: "1" });
  assert.strictEqual(r.status, 0);
  assert.strictEqual(r.stdout, "");
});

test("names only skills that ship", () => {
  const fs = require("fs");
  for (const skill of ["plan-first", "prove-it"]) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", "skills", "engineering", skill, "SKILL.md")));
  }
});
