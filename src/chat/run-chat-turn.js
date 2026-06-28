import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildInitialPromptSet } from "../prompts/build-prompts.js";
import { prepareSessionFromText } from "../session/prepare-session.js";

function assistantForPreparedSession(result) {
  const proposalCount = result.manifest.prompts.filter((prompt) => prompt.filename.includes("01-proposal")).length;

  return [
    "I prepared a council workspace for this problem.",
    "",
    `The first round will ask ${proposalCount} engineers to produce independent designs before they see each other.`,
    "After that, the critique and chair synthesis prompts are ready for the internal pipeline.",
    "",
    "Next adapter step: send these prompt packets to one model under different role specs, then assemble the validated decision artifact."
  ].join("\n");
}

function assistantForPushback() {
  return [
    "Got it. I saved that as owner pushback.",
    "",
    "For the next pipeline step, this should trigger a targeted rerun rather than starting over: the chair should decide which roles need to respond, then update the decision artifact with preserved dissent."
  ].join("\n");
}

async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeConversation(sessionDir, conversation) {
  await writeFile(resolve(sessionDir, "conversation.json"), `${JSON.stringify(conversation, null, 2)}\n`, "utf8");
}

export async function runChatTurn({ message, sessionId, sessionsDir = "data/sessions", now = new Date() }) {
  if (!message || message.trim() === "") {
    throw new Error("Message is required");
  }

  if (!sessionId) {
    const result = await prepareSessionFromText({
      problem: message,
      sourceLabel: "chat",
      sessionsDir,
      now
    });

    const assistantMessage = assistantForPreparedSession(result);
    const conversation = {
      id: result.sessionId,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      messages: [
        { role: "user", content: message, createdAt: now.toISOString() },
        { role: "assistant", content: assistantMessage, createdAt: now.toISOString() }
      ]
    };

    await writeConversation(result.sessionDir, conversation);

    return {
      sessionId: result.sessionId,
      sessionDir: result.sessionDir,
      conversation,
      manifest: result.manifest,
      assistantMessage
    };
  }

  const sessionDir = resolve(process.cwd(), sessionsDir, sessionId);
  const conversationPath = resolve(sessionDir, "conversation.json");
  const manifestPath = resolve(sessionDir, "manifest.json");
  const conversation = await readJson(conversationPath, {
    id: sessionId,
    createdAt: now.toISOString(),
    messages: []
  });
  const manifest = await readJson(manifestPath, undefined);
  const assistantMessage = assistantForPushback();

  conversation.updatedAt = now.toISOString();
  conversation.messages.push({ role: "user", content: message, createdAt: now.toISOString() });
  conversation.messages.push({ role: "assistant", content: assistantMessage, createdAt: now.toISOString() });

  const transcript = conversation.messages.map((item) => `${item.role.toUpperCase()}:\n${item.content}`).join("\n\n");
  const promptSet = buildInitialPromptSet(transcript);
  const promptsDir = resolve(sessionDir, "prompts");

  await mkdir(promptsDir, { recursive: true });
  await Promise.all(promptSet.map((prompt) => writeFile(resolve(promptsDir, prompt.filename), prompt.content, "utf8")));
  await writeConversation(sessionDir, conversation);

  return {
    sessionId,
    sessionDir,
    conversation,
    manifest,
    assistantMessage
  };
}
