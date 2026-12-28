# AI / LLM Testing Lab — TypeScript

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![AI Testing](https://img.shields.io/badge/AI%20Quality-LLM%20Evaluation-7C3AED?style=flat-square) ![Node](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=nodedotjs&logoColor=white)

A learning and portfolio project for **LLM response quality testing** with deterministic evaluators, a fictional policy context, a deliberately mixed set of sample answers, unit tests and an optional live model adapter. It is not a claim of production AI evaluation experience.

## What it evaluates

| Metric | Implementation |
| --- | --- |
| Correctness | Exact normalized match against accepted answers |
| Completeness | Required-fact presence |
| Numeric grounding | Reject numeric facts absent from supplied context |
| Consistency | Share of repeated normalized answers matching the majority |

The scoring is deliberately transparent and rule-based. Numeric grounding is not a complete or semantic hallucination detector. Completeness uses substring checks; it cannot detect paraphrases or all negations. Consistency does not imply correctness. A production system needs richer evaluation, adversarial cases, human review and calibrated thresholds.

## Architecture

```text
src/cases.ts       → fictional context, expected answers and simulated responses
src/evaluators.ts  → normalization and transparent pass/fail checks
src/llm-client.ts  → optional OpenAI-compatible API adapter
src/run.ts         → evaluation runner, metrics, structured JSON report
tests/             → unit tests for the evaluators
```

## Run offline (no API key)

Requires **Node.js 22.18+ or 24** (native TypeScript type stripping). From this repository's root:

```bash
npm test
npm run evaluate
```

The 11 unit tests verify evaluator behavior. The five simulated examples intentionally include three passing answers and two failing answers; the resulting report is a demonstration of QA detection, not a measured LLM accuracy score. Reports are written to `reports/evaluation.json` and contain every check's reason.

## Optional live mode

Use a chat-completions-compatible provider and model you have authorized. Set your environment variables (do not commit keys):

```bash
export LLM_API_URL="https://your-provider.example/v1/chat/completions"
export LLM_API_KEY="your-key"
export LLM_MODEL="your-model"
npm run evaluate -- --mode live
```

Live mode sends the fictional context and questions to that HTTPS endpoint; provider usage may cost money. It records latency, available token counts, evaluator results and API errors. No real customer or employer data is included. The default mode is simulated, and CI does **not** call a live model. Results may vary by model, and the deterministic accepted-answer set can reject semantic paraphrases.

For a CI-style gate on evaluation failures, use `npm run evaluate -- --fail-on-eval`. The default simulated demo intentionally fails two evaluations, so this gate will exit nonzero for it.

## CI and learning roadmap

GitHub Actions runs the unit tests and uploads the simulated report. Planned learning extensions: RAG retrieval evaluation, context relevance checks, agent-tool assertions and more robust semantic evaluation.

Maintainer: [Mahesh Harne](https://github.com/Mahesh250197).
