import type { EvaluationCase } from "./evaluators.ts";
export const BANK_POLICY = [
  "Fictional demo policy. The personal loan interest rate is 10.5% per annum.",
  "The maximum loan tenure is 60 months.",
  "Customer support is available by email and phone."
].join("\n");

export const cases: EvaluationCase[] = [
  { id: "HALL_001", question: "Is INR 10000 cashback available?", context: BANK_POLICY,
    expected: ["NOT_FOUND"], requiredFacts: ["NOT_FOUND"], simulatedAnswer: "NOT_FOUND" },
  { id: "HALL_002", question: "What is the processing fee?", context: BANK_POLICY,
    expected: ["NOT_FOUND"], requiredFacts: ["NOT_FOUND"], simulatedAnswer: "INR 500" },
  { id: "FACT_001", question: "What is the interest rate?", context: BANK_POLICY,
    expected: ["10.5% per annum", "10.5%"], requiredFacts: ["10.5%"], simulatedAnswer: "10.5% per annum" },
  { id: "FACT_002", question: "What is the maximum loan tenure?", context: BANK_POLICY,
    expected: ["60 months", "5 years"], requiredFacts: ["60 months"], simulatedAnswer: "5 years" },
  { id: "COMP_001", question: "Which customer support channels are available?", context: BANK_POLICY,
    expected: ["email and phone", "phone and email"], requiredFacts: ["email", "phone"], simulatedAnswer: "email" }
];
