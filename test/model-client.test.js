import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimateFullCouncilCalls } from "../src/council/pipeline-progress.js";
import { createModelClient } from "../src/model-clients/index.js";

describe("model clients", () => {
  it("defaults to a fake client that makes no API calls", async () => {
    const client = createModelClient({ provider: "fake" });
    const result = await client.complete({ metadata: { round: "framing" } });

    assert.equal(client.provider, "fake");
    assert.match(result.content, /No API call was made/);
    assert.equal(result.usage.inputTokens, 0);
  });

  it("requires explicit provider support", () => {
    assert.throws(() => createModelClient({ provider: "mystery" }), /Unsupported AI_PROVIDER/);
  });
});

describe("council progress", () => {
  it("estimates the full first-run LLM call count", () => {
    assert.equal(estimateFullCouncilCalls(), 10);
  });
});
