export function createOpenAiModelClient({ apiKey, model }) {
  if (!apiKey) {
    throw new Error("AI_API_KEY is required for the OpenAI model client");
  }

  if (!model) {
    throw new Error("AI_MODEL is required for the OpenAI model client");
  }

  return {
    provider: "openai",
    model,
    async complete({ system, prompt, responseFormat = "json", metadata = {} }) {
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model,
          input: [
            {
              role: "system",
              content: system ?? "You are a senior software architecture assistant."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          metadata,
          ...(responseFormat === "json" ? { text: { format: { type: "json_object" } } } : {})
        })
      });

      if (!response.ok) {
        const body = await response.text();
        throw new Error(`OpenAI request failed: ${response.status} ${body}`);
      }

      const payload = await response.json();
      const content =
        payload.output_text ??
        payload.output
          ?.flatMap((item) => item.content ?? [])
          .map((item) => item.text)
          .filter(Boolean)
          .join("\n") ??
        "";

      return {
        content,
        usage: {
          inputTokens: payload.usage?.input_tokens ?? 0,
          outputTokens: payload.usage?.output_tokens ?? 0
        },
        raw: payload
      };
    }
  };
}
