import { mkdir, writeFile } from "node:fs/promises";
import { cases } from "./cases.ts";
import { evaluate } from "./evaluators.ts";
import { askModel } from "./llm-client.ts";

const modeIndex = process.argv.indexOf("--mode");
const mode = modeIndex >= 0 ? process.argv[modeIndex + 1] : "simulated";
if (mode !== "simulated" && mode !== "live") throw new Error("Use --mode simulated or --mode live");
const results = [];
for (const testCase of cases) {
  try {
    const reply = mode === "simulated" ? { answer: testCase.simulatedAnswer, latencyMs: null, usage: null } : await askModel(testCase.question, testCase.context);
    const evaluated = evaluate(testCase, reply.answer);
    results.push({ ...evaluated, latencyMs: reply.latencyMs, usage: reply.usage });
    console.log(`${testCase.id} ${evaluated.passed ? "PASS" : "FAIL"}: ${reply.answer}`);
  } catch (error) {
    results.push({ id: testCase.id, question: testCase.question, passed: false, error: error instanceof Error ? error.message : "Unknown API error" });
    console.log(`${testCase.id} ERROR`);
  }
}
const passed = results.filter(result => result.passed).length;
const report = { mode, generatedAt: new Date().toISOString(), total: results.length, passed,
  failed: results.length - passed, passRate: passed / results.length, results };
await mkdir("reports", { recursive: true });
await writeFile("reports/evaluation.json", JSON.stringify(report, null, 2) + "\n");
console.log(`Mode: ${mode} | Passed: ${passed}/${results.length} | Report: reports/evaluation.json`);
// Demonstration failures are intentionally reported without failing the unit-test pipeline.
if (process.argv.includes("--fail-on-eval") && passed !== results.length) process.exitCode = 1;
