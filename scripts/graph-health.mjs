// Guards the graphify graph against token bloat and staleness.
// Usage: pnpm graph:check   (exit 1 when a budget is broken)
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, statSync } from "node:fs";

const OUT_DIR = "graphify-out";
const MAX_NODES = 5000;
const MAX_REPORT_BYTES = 60_000;
const CHARS_PER_TOKEN = 4;
const MTIME_SLACK_SECONDS = 1;
const SOURCE_PATTERN = /\.(ts|tsx|js|jsx|mjs)$/;
const NOISE_PATTERN = /^(\.agent|\.agents|\.claude|skills|public|scratch|docs|design-system|node_modules|\.next)\/|\.min\.m?js$/;

function readGraph() {
  const graphPath = `${OUT_DIR}/graph.json`;
  const reportPath = `${OUT_DIR}/GRAPH_REPORT.md`;
  if (!existsSync(graphPath) || !existsSync(reportPath)) {
    throw new Error("No graph found. Run: graphify update .");
  }
  return {
    nodes: JSON.parse(readFileSync(graphPath, "utf8")).nodes,
    report: readFileSync(reportPath, "utf8"),
  };
}

function findNoise(nodes) {
  const files = nodes.map((node) => String(node.source_file ?? "").replaceAll("\\", "/"));
  return [...new Set(files.filter((file) => NOISE_PATTERN.test(file)))];
}

function findChangedSources() {
  const manifest = JSON.parse(readFileSync(`${OUT_DIR}/manifest.json`, "utf8"));
  const edited = Object.entries(manifest)
    .filter(([file, entry]) => !existsSync(file) || statSync(file).mtimeMs / 1000 - entry.mtime > MTIME_SLACK_SECONDS)
    .map(([file]) => file);
  const known = new Set(Object.keys(manifest).map((file) => file.replaceAll("\\", "/")));
  const added = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src"], { encoding: "utf8" })
    .split(/\r?\n/)
    .filter((file) => SOURCE_PATTERN.test(file) && existsSync(file) && !known.has(file));
  return [...edited, ...added];
}

// The report's commit hash is not rewritten when a rebuild finds no structural change,
// so freshness is judged from the build manifest instead.
function checkFreshness() {
  const changed = findChangedSources();
  if (changed.length === 0) return "fresh";
  return `STALE (${changed.length} files changed, e.g. ${changed[0]}) - run: graphify update .`;
}

function main() {
  const { nodes, report } = readGraph();
  const reportBytes = Buffer.byteLength(report);
  const noise = findNoise(nodes);
  const failures = [
    nodes.length > MAX_NODES && `graph has ${nodes.length} nodes (budget ${MAX_NODES})`,
    reportBytes > MAX_REPORT_BYTES && `report is ${reportBytes} bytes (budget ${MAX_REPORT_BYTES})`,
    noise.length > 0 && `${noise.length} ignored files leaked into the graph, e.g. ${noise.slice(0, 3).join(", ")}`,
  ].filter(Boolean);

  process.stdout.write(
    [
      `nodes:     ${nodes.length} / ${MAX_NODES}`,
      `report:    ${reportBytes} bytes (~${Math.round(reportBytes / CHARS_PER_TOKEN)} tokens)`,
      `freshness: ${checkFreshness()}`,
      ...failures.map((failure) => `FAIL: ${failure}`),
      failures.length === 0 ? "OK: within token budgets" : "Fix .graphifyignore, then: graphify update . --force",
      "",
    ].join("\n"),
  );
  process.exitCode = failures.length === 0 ? 0 : 1;
}

try {
  main();
} catch (error) {
  process.stderr.write(`graph check failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
