// Resumen corto de la última corrida e2e (test-results/e2e-results.json):
// estado de cada test y, si falló, el paso, el error y los archivos para mirar.
// Uso: node e2e/summarize.mjs
import { readFileSync } from "node:fs";

const REPORT = "test-results/e2e-results.json";
const stripAnsi = (text = "") => text.replace(/\u001b\[[0-9;]*m/g, "");

let report;
try {
  report = JSON.parse(readFileSync(REPORT, "utf8"));
} catch {
  console.error(`No hay ${REPORT}: corré primero npm run test:e2e`);
  process.exit(1);
}

function* specs(suite, file = suite.file) {
  for (const spec of suite.specs ?? []) yield { spec, file: spec.file ?? file };
  for (const child of suite.suites ?? []) yield* specs(child, child.file ?? file);
}

/** Primer paso (test.step) que tiene error, buscando también en pasos anidados. */
function failedStep(steps = []) {
  for (const step of steps) {
    if (step.error) return failedStep(step.steps) ?? step.title;
  }
  return null;
}

let failures = 0;
for (const suite of report.suites ?? []) {
  for (const { spec, file } of specs(suite)) {
    const result = spec.tests?.[0]?.results?.at(-1);
    const status = result?.status ?? "skipped";
    const seconds = result ? (result.duration / 1000).toFixed(1) : "-";
    console.log(`${status === "passed" ? "PASS" : status.toUpperCase()}  ${file}:${spec.line}  ${spec.title}  (${seconds}s)`);
    if (status === "passed" || status === "skipped") continue;

    failures++;
    const step = failedStep(result.steps);
    if (step) console.log(`      paso: ${step}`);
    const message = stripAnsi(result.error?.message ?? result.errors?.[0]?.message).split("\n").slice(0, 8);
    for (const line of message) console.log(`      ${line}`);
    for (const attachment of result.attachments ?? []) {
      if (attachment.path) console.log(`      archivo: ${attachment.path}`);
    }
  }
}

const { expected = 0, unexpected = 0, flaky = 0, skipped = 0 } = report.stats ?? {};
console.log(`\n${expected} ok, ${unexpected} fallaron, ${flaky} flaky, ${skipped} salteados`);
process.exit(failures ? 1 : 0);
