export type EvaluationCase = {
  id: string; question: string; expected: string[]; requiredFacts: string[];
  context: string; simulatedAnswer: string;
};
export type Check = { passed: boolean; reason: string };
export const NOT_FOUND = "NOT_FOUND";

export function normalize(input: string): string {
  return input.trim().toLowerCase().replace(/\b(\d+)\s+years?\b/g, (_, n) => `${Number(n) * 12} months`)
    .replace(/\s+/g, " ").replace(/[.!?]+$/, "");
}

export function correctness(actual: string, expected: string[]): Check {
  const passed = expected.some(answer => normalize(answer) === normalize(actual));
  return { passed, reason: passed ? "Matches an accepted normalized answer" : "Does not match any accepted answer" };
}

export function completeness(actual: string, required: string[]): Check {
  const text = normalize(actual);
  const missing = required.filter(fact => !text.includes(normalize(fact)));
  return { passed: missing.length === 0, reason: missing.length ? `Missing required facts: ${missing.join(", ")}` : "All required facts present" };
}

function numericFacts(text: string): Set<string> {
  const values = normalize(text).match(/\b\d+(?:\.\d+)?\s*(?:%|months?\b|inr\b|days?\b)?/g) ?? [];
  return new Set(values.map(value => value.trim().replace(/\s+/g, " ")));
}

/** Rule-based numeric grounding only; not a general semantic hallucination detector. */
export function numericGrounding(actual: string, context: string): Check {
  const supported = numericFacts(context);
  const unsupported = [...numericFacts(actual)].filter(value => !supported.has(value));
  return { passed: unsupported.length === 0,
    reason: unsupported.length ? `Unsupported numeric facts: ${unsupported.join(", ")}` : "No unsupported numeric facts detected" };
}

export function evaluate(testCase: EvaluationCase, answer: string) {
  const checks = {
    correctness: correctness(answer, testCase.expected),
    completeness: completeness(answer, testCase.requiredFacts),
    numericGrounding: numericGrounding(answer, testCase.context)
  };
  return {
    id: testCase.id, question: testCase.question, expected: testCase.expected, actual: answer,
    checks, passed: Object.values(checks).every(check => check.passed)
  };
}

export function consistency(answers: string[]) {
  if (!answers.length) return { distinctAnswers: 0, score: null, consistent: false };
  const counts = new Map<string, number>();
  for (const answer of answers) {
    const normalized = normalize(answer);
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }
  return { distinctAnswers: counts.size, score: Math.max(...counts.values()) / answers.length, consistent: counts.size === 1 };
}
