const { test } = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { spawnSync } = require("child_process");

const HOOK = path.join(__dirname, "..", "hooks", "block-sensitive-files.js");
const run = (tool_name, file_path) => {
  const r = spawnSync("node", [HOOK], {
    input: JSON.stringify({ tool_name, tool_input: { file_path } }),
    encoding: "utf8",
  });
  assert.strictEqual(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecision : "allow";
};

test("blocks reading env files and keys", () => {
  for (const f of ["/repo/.env", "/repo/apps/web/.env.local", "/repo/certs/server.pem", "/home/u/.ssh/id_ed25519"]) {
    assert.strictEqual(run("Read", f), "deny", f);
  }
});

test("examples and templates stay readable and editable", () => {
  for (const f of ["/repo/.env.example", "/repo/.env.local.example", "/repo/.env.template", "/repo/.env.sample"]) {
    assert.strictEqual(run("Read", f), "allow", f);
    assert.strictEqual(run("Edit", f), "allow", f);
  }
});

test("source files named after secrets stay readable", () => {
  for (const f of ["/repo/scripts/lib/secrets.sh", "/repo/src/credentials.ts", "/repo/.npmrc"]) {
    assert.strictEqual(run("Read", f), "allow", f);
  }
});

test("still blocks editing env files", () => {
  assert.strictEqual(run("Edit", "/repo/.env"), "deny");
  assert.strictEqual(run("Write", "/repo/.env.production"), "deny");
});

test("deny carries a reason and the event name", () => {
  const r = spawnSync("node", [HOOK], {
    input: JSON.stringify({ tool_name: "Read", tool_input: { file_path: "/repo/.env" } }),
    encoding: "utf8",
  });
  const out = JSON.parse(r.stdout).hookSpecificOutput;
  assert.strictEqual(out.hookEventName, "PreToolUse");
  assert.match(out.permissionDecisionReason, /\.env/);
});
