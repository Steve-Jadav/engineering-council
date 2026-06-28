import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { prepareSession } from "../src/session/prepare-session.js";

describe("prepareSession", () => {
  it("creates a local session with input, manifest, and independent proposal prompts", async () => {
    const dir = await mkdtemp(join(tmpdir(), "engineering-council-"));

    try {
      const problemPath = join(dir, "queue-problem.md");
      await writeFile(problemPath, "# Problem\n\nDesign a durable job queue.", "utf8");

      const result = await prepareSession({
        problemPath,
        sessionsDir: join(dir, "sessions"),
        now: new Date("2026-06-28T12:00:00.000Z")
      });

      assert.equal(result.sessionId, "2026-06-28T120000000Z-queue-problem");

      const manifest = JSON.parse(await readFile(join(result.sessionDir, "manifest.json"), "utf8"));
      assert.equal(manifest.status, "prepared");
      assert.equal(manifest.prompts.length, 7);

      const staffPrompt = await readFile(
        join(result.sessionDir, "prompts/01-proposal-01-staff-product-engineer.md"),
        "utf8"
      );

      assert.match(staffPrompt, /Staff Product Engineer/);
      assert.match(staffPrompt, /Design a durable job queue/);
      assert.match(staffPrompt, /Work independently/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("rejects an empty problem statement", async () => {
    const dir = await mkdtemp(join(tmpdir(), "engineering-council-"));

    try {
      const problemPath = join(dir, "empty.md");
      await writeFile(problemPath, "  \n", "utf8");

      await assert.rejects(
        () => prepareSession({ problemPath, sessionsDir: join(dir, "sessions") }),
        /Problem statement is empty/
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
