import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { runChatTurn } from "../src/chat/run-chat-turn.js";

describe("runChatTurn", () => {
  it("creates a local chat-backed council workspace", async () => {
    const dir = await mkdtemp(join(tmpdir(), "engineering-council-chat-"));

    try {
      const result = await runChatTurn({
        message: "Design a durable webhook ingestion service.",
        sessionsDir: join(dir, "sessions"),
        now: new Date("2026-06-28T12:00:00.000Z")
      });

      assert.equal(result.sessionId, "2026-06-28T120000000Z-chat");
      assert.match(result.assistantMessage, /prepared a council workspace/);
      assert.equal(result.conversation.messages.length, 2);
      assert.equal(result.manifest.prompts.length, 7);

      const conversation = JSON.parse(await readFile(join(result.sessionDir, "conversation.json"), "utf8"));
      assert.equal(conversation.messages[0].content, "Design a durable webhook ingestion service.");

      const prompt = await readFile(
        join(result.sessionDir, "prompts/01-proposal-02-principal-systems-engineer.md"),
        "utf8"
      );
      assert.match(prompt, /Principal Systems Engineer/);
      assert.match(prompt, /Design a durable webhook ingestion service/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("records follow-up pushback in the same session", async () => {
    const dir = await mkdtemp(join(tmpdir(), "engineering-council-chat-"));

    try {
      const firstTurn = await runChatTurn({
        message: "Design tenant isolation for a small SaaS.",
        sessionsDir: join(dir, "sessions"),
        now: new Date("2026-06-28T12:00:00.000Z")
      });

      const secondTurn = await runChatTurn({
        sessionId: firstTurn.sessionId,
        message: "This is too complex for a solo developer.",
        sessionsDir: join(dir, "sessions"),
        now: new Date("2026-06-28T12:05:00.000Z")
      });

      assert.equal(secondTurn.sessionId, firstTurn.sessionId);
      assert.equal(secondTurn.conversation.messages.length, 4);
      assert.match(secondTurn.assistantMessage, /owner pushback/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
