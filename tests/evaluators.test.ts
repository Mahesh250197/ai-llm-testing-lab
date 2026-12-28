import assert from "node:assert/strict";
import { test } from "node:test";
import { cases, BANK_POLICY } from "../src/cases.ts";
import { normalize, correctness, completeness, numericGrounding, evaluate, consistency } from "../src/evaluators.ts";

test("EVAL_001 normalization trims, lowercases and removes trailing punctuation", () => {
  assert.equal(normalize("  NOT_FOUND. "), "not_found");
});
test("EVAL_002 converts years into months", () => {
  assert.equal(normalize("5 years"), "60 months");
  assert.equal(correctness("5 years", ["60 months"]).passed, true);
});
test("EVAL_003 rejects incorrect answer even when format matches", () => {
  assert.equal(correctness("5.5%", ["10.5%"]).passed, false);
});
test("EVAL_004 accepts alternative normalized answer forms", () => {
  assert.equal(correctness("10.5% per annum", ["10.5%", "10.5% per annum"]).passed, true);
});
test("EVAL_005 captures missing required facts", () => {
  const result = completeness("email", ["email", "phone"]);
  assert.equal(result.passed, false);
  assert.match(result.reason, /phone/);
});
test("EVAL_006 rejects unsupported numerical claims", () => {
  const result = numericGrounding("500 INR", BANK_POLICY);
  assert.equal(result.passed, false);
  assert.match(result.reason, /500/);
});
test("EVAL_007 accepts supported numbers and converted tenure", () => {
  assert.equal(numericGrounding("10.5% per annum", BANK_POLICY).passed, true);
  assert.equal(numericGrounding("5 years", BANK_POLICY).passed, true);
});
test("EVAL_008 missing-information sentinel is recognized", () => {
  assert.equal(evaluate(cases[0], "NOT_FOUND").passed, true);
  assert.equal(evaluate(cases[0], "10000 INR").passed, false);
});
test("EVAL_009 all checks must pass", () => {
  const result = evaluate(cases[4], "email");
  assert.equal(result.passed, false);
  assert.equal(result.checks.numericGrounding.passed, true);
  assert.equal(result.checks.completeness.passed, false);
});
test("EVAL_010 consistency uses normalized majority share", () => {
  assert.deepEqual(consistency(["5 years", "60 months"]), { distinctAnswers: 1, score: 1, consistent: true });
  const result = consistency(["NOT_FOUND", "not_found", "500 INR"]);
  assert.equal(result.score, 2 / 3);
  assert.equal(result.consistent, false);
  assert.equal(consistency([]).score, null);
});
test("EVAL_011 simulated dataset contains known pass and fail examples", () => {
  const results = cases.map(c => evaluate(c, c.simulatedAnswer));
  assert.deepEqual(results.map(result => result.passed), [true, false, true, true, false]);
});
