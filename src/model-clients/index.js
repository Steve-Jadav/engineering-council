import { createFakeModelClient } from "./fake.js";
import { createOpenAiModelClient } from "./openai.js";

export function createModelClient({
  provider = process.env.AI_PROVIDER ?? "fake",
  apiKey = process.env.AI_API_KEY,
  model = process.env.AI_MODEL
} = {}) {
  if (provider === "fake" || provider === "dry-run") {
    return createFakeModelClient();
  }

  if (provider === "openai") {
    return createOpenAiModelClient({ apiKey, model });
  }

  throw new Error(`Unsupported AI_PROVIDER: ${provider}`);
}
