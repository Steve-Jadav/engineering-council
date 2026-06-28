import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { buildInitialPromptSet } from "../prompts/build-prompts.js";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function timestampForId(date) {
  return date.toISOString().replaceAll(":", "").replaceAll(".", "").replace("Z", "Z");
}

async function writePreparedSession({ problem, source, slug, sessionsDir, now }) {
  if (problem.trim() === "") {
    throw new Error("Problem statement is empty");
  }

  const inputSlug = slugify(slug) || "problem";
  const sessionId = `${timestampForId(now)}-${inputSlug}`;
  const sessionDir = resolve(process.cwd(), sessionsDir, sessionId);
  const promptsDir = resolve(sessionDir, "prompts");
  const promptSet = buildInitialPromptSet(problem);

  await mkdir(promptsDir, { recursive: true });
  await writeFile(resolve(sessionDir, "input.md"), problem, "utf8");

  await Promise.all(
    promptSet.map((prompt) => writeFile(resolve(promptsDir, prompt.filename), prompt.content, "utf8"))
  );

  const manifest = {
    id: sessionId,
    createdAt: now.toISOString(),
    status: "prepared",
    input: source,
    prompts: promptSet.map(({ filename, title, roleId }) => ({
      filename: `prompts/${filename}`,
      title,
      ...(roleId ? { roleId } : {})
    })),
    nextSteps: [
      "Send 00-framing.md to the model and save the JSON response.",
      "Send each 01-proposal prompt independently so council members do not see each other yet.",
      "Use the proposal outputs as input for cross-critique.",
      "Use framing, proposals, critiques, and deliberation notes for chair synthesis.",
      "Assemble session.json, validate it, then render report.html."
    ]
  };

  await writeFile(resolve(sessionDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return {
    sessionId,
    sessionDir,
    manifest
  };
}

export async function prepareSession({ problemPath, sessionsDir = "data/sessions", now = new Date() }) {
  const resolvedProblemPath = resolve(process.cwd(), problemPath);
  const problem = await readFile(resolvedProblemPath, "utf8");

  try {
    return await writePreparedSession({
      problem,
      sessionsDir,
      now,
      slug: basename(problemPath, ".md"),
      source: {
        sourceType: "markdown-file",
        sourcePath: resolvedProblemPath,
        copiedTo: "input.md"
      }
    });
  } catch (error) {
    if (error.message === "Problem statement is empty") {
      throw new Error(`Problem statement is empty: ${resolvedProblemPath}`);
    }

    throw error;
  }
}

export async function prepareSessionFromText({
  problem,
  sourceLabel = "chat",
  sessionsDir = "data/sessions",
  now = new Date()
}) {
  return writePreparedSession({
    problem,
    sessionsDir,
    now,
    slug: sourceLabel,
    source: {
      sourceType: "chat",
      sourceLabel,
      copiedTo: "input.md"
    }
  });
}
