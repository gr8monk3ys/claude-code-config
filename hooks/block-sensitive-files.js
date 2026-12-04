#!/usr/bin/env node
/**
 * PreToolUse Hook: keep Claude out of secret files.
 * Edit/Write: blocks every pattern in SENSITIVE_PATTERNS.
 * Read and Grep: block only files that hold secret values (READ_PATTERNS), so
 * source such as secrets.sh or credentials.ts stays readable. A Grep is judged
 * by its `path`, so searching a directory is allowed and grepping .env is not.
 * Examples and templates (.env.example, .env.template, .env.sample) are always allowed.
 *
 * Usage: Configure in hooks.json under PreToolUse
 * Matcher: "Read|Grep|Edit|Write"
 *
 * Cross-platform Node.js implementation
 */

// Error logging utility
function logError(context, err) {
  console.error(`[Hook Error] block-sensitive-files: ${context} - ${err.message}`);
}

// Sensitive file patterns to block
const SENSITIVE_PATTERNS = [
  /\.env$/i,
  /\.env\..*/i,
  /secrets?\./i,
  /credentials?\./i,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.pfx$/i,
  /id_rsa/i,
  /id_ed25519/i,
  /\.aws\/credentials/i,
  /\.ssh\//i,
  /firebase.*\.json$/i,
  /serviceAccount.*\.json$/i,
  /google-credentials\.json$/i,
  /client_secret[^/]*\.json$/i,
  /\.npmrc$/i,
  /\.pypirc$/i,
  /token\.json$/i,
];

// Read stdin
async function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("readable", () => {
      let chunk;
      while ((chunk = process.stdin.read())) {
        data += chunk;
      }
    });
    process.stdin.on("end", () => {
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        logError("stdin parse", err);
        resolve({});
      }
    });
    process.stdin.on("error", (err) => {
      logError("stdin read", err);
      resolve({});
    });
    setTimeout(() => resolve({}), 500);
  });
}

// Files whose contents are secret values, blocked even for reading
const READ_PATTERNS = [
  /(^|\/)\.env(\.[^/]*)?$/i,
  /\.env$/i,
  /\.(pem|key|p12|pfx)$/i,
  /(^|\/)id_(rsa|ed25519|ecdsa)(\.pub)?$/i,
  // Anything under .ssh/ but the files that hold no private key
  /(^|\/)\.ssh\/(?![^/]*\.pub$|known_hosts(\.old)?$|config$|authorized_keys2?$)[^/]+$/i,
  /(^|\/)client_secret[^/]*\.json$/i,
  /\.aws\/credentials$/i,
  /(^|\/)credentials\.json$/i,
  /serviceAccount[^/]*\.json$/i,
  /google-credentials\.json$/i,
  /(^|\/)token\.json$/i,
];

// Committed stand-ins that hold no values
const EXAMPLE = /\.(example|template|sample)$/i;

function decide(toolName, filePath) {
  if (!filePath || EXAMPLE.test(filePath)) return null;
  const reading = toolName === "Read" || toolName === "Grep";
  const patterns = reading ? READ_PATTERNS : SENSITIVE_PATTERNS;
  const hit = patterns.find((p) => p.test(filePath));
  if (!hit) return null;
  const verb = reading ? "Reading" : "Changing";
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: `${verb} '${filePath}' is blocked: it matches the sensitive file pattern ${hit} and may hold secrets. Ask the user for the value you need, or edit the matching .example file.`,
    },
  };
}

async function main() {
  const input = await readStdin();
  const ti = input.tool_input || {};
  const out = decide(input.tool_name, ti.file_path || (input.tool_name === "Grep" ? ti.path : "") || "");
  if (out) process.stdout.write(JSON.stringify(out));
  process.exit(0);
}

if (require.main === module) main();

module.exports = { decide };
