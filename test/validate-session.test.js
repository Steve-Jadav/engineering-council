import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { assertValidSession, validateSession } from "../src/session/validate-session.js";

function createFixtureSession() {
  return JSON.parse(readFileSync("examples/valid-session.json", "utf8"));
}

describe("validateSession", () => {
  it("accepts the valid session fixture", () => {
    const result = validateSession(createFixtureSession());

    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
  });

  it("rejects unknown role references", () => {
    const session = createFixtureSession();
    session.proposals[0].roleId = "ghost-role";

    const result = validateSession(session);

    assert.equal(result.valid, false);
    assert.ok(result.errors.includes("proposals[0].roleId must match a role id"));
  });

  it("rejects missing structured synthesis fields", () => {
    const session = createFixtureSession();
    delete session.synthesis.risks;

    const result = validateSession(session);

    assert.equal(result.valid, false);
    assert.ok(result.errors.includes("synthesis.risks is required"));
    assert.ok(result.errors.includes("synthesis.risks must be a non-empty array"));
  });

  it("throws a readable validation error", () => {
    const session = createFixtureSession();
    session.problem = "";

    assert.throws(
      () => assertValidSession(session),
      /Invalid council session:\n- problem must be a non-empty string/
    );
  });
});
