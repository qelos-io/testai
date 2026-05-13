export interface AnthropicTextResult {
  readonly text: string;
}

/**
 * Single non-streaming Messages call (for optional e2e token smoke).
 * @see https://docs.anthropic.com/en/api/messages
 */
export async function completeAnthropicMessage(options: {
  readonly apiKey: string;
  readonly model?: string;
  readonly system: string;
  readonly user: string;
  readonly maxTokens?: number;
}): Promise<AnthropicTextResult> {
  const model = options.model ?? "claude-3-5-haiku-20241022";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": options.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: options.maxTokens ?? 256,
      system: options.system,
      messages: [{ role: "user", content: options.user }],
    }),
  });
  const raw = await res.text();
  if (!res.ok) {
    throw new Error(
      `Anthropic HTTP ${String(res.status)}: ${raw.slice(0, 500)}`,
    );
  }
  let body: unknown;
  try {
    body = JSON.parse(raw) as unknown;
  } catch {
    throw new Error(`Anthropic: non-JSON body: ${raw.slice(0, 200)}`);
  }
  const content = (body as { content?: unknown }).content;
  if (!Array.isArray(content) || content.length === 0) {
    throw new Error(`Anthropic: unexpected shape: ${raw.slice(0, 300)}`);
  }
  const first = content[0] as { type?: unknown; text?: unknown };
  if (first.type !== "text" || typeof first.text !== "string") {
    throw new Error(`Anthropic: first block not text: ${raw.slice(0, 300)}`);
  }
  return { text: first.text };
}
