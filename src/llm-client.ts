type ChatResult = { answer: string; latencyMs: number; usage: { promptTokens: number | null; completionTokens: number | null } };
type ChatPayload = { choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: unknown; completion_tokens?: unknown } };

/** Optional OpenAI-compatible chat completions adapter. Never logs credentials. */
export async function askModel(question: string, context: string): Promise<ChatResult> {
  const apiUrl = process.env.LLM_API_URL, apiKey = process.env.LLM_API_KEY, model = process.env.LLM_MODEL;
  if (!apiUrl || !apiKey || !model) throw new Error("Set LLM_API_URL, LLM_API_KEY and LLM_MODEL for live mode");
  const url = new URL(apiUrl);
  if (url.protocol !== "https:") throw new Error("LLM_API_URL must use HTTPS");
  const start = performance.now();
  const response = await fetch(url, {
    method: "POST", headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    redirect: "error",
    body: JSON.stringify({
      model, messages: [
        { role: "system", content: "Answer only from the supplied fictional policy. Return the exact text NOT_FOUND if the answer is absent. Be concise. Do not add unsupported claims." },
        { role: "user", content: `POLICY:\n${context}\n\nQUESTION:\n${question}` }
      ]
    }),
    signal: AbortSignal.timeout(30_000)
  });
  if (!response.ok) throw new Error(`Model API returned HTTP ${response.status}`);
  const data = await response.json() as ChatPayload;
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new Error("No text answer in model response");
  const count = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : null;
  return { answer: content, latencyMs: Math.round(performance.now() - start),
    usage: { promptTokens: count(data.usage?.prompt_tokens), completionTokens: count(data.usage?.completion_tokens) } };
}
