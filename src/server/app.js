import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runChatTurn } from "../chat/run-chat-turn.js";
import { fullCouncilProgressSteps } from "../council/pipeline-progress.js";

const projectRoot = resolve(import.meta.dirname, "../..");
const publicRoot = resolve(projectRoot, "public");
const port = Number(process.env.PORT || 4173);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

function sendJson(response, status, payload) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8");
}

async function serveFile(response, root, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = resolve(root, `.${decodeURIComponent(requestedPath)}`);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    response.writeHead(200, { "content-type": contentTypes[extname(filePath)] || "application/octet-stream" });
    response.end(file);
  } catch (error) {
    if (error.code === "ENOENT") {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    throw error;
  }
}

function sendEvent(response, event, data) {
  response.write(`event: ${event}\n`);
  response.write(`data: ${JSON.stringify(data)}\n\n`);
}

async function streamDryRunCouncil(response, body) {
  response.writeHead(200, {
    "cache-control": "no-cache",
    connection: "keep-alive",
    "content-type": "text/event-stream; charset=utf-8"
  });

  sendEvent(response, "status", {
    message: "Starting local dry-run. No API call will be made."
  });

  const result = await runChatTurn({
    message: body.message,
    sessionId: body.sessionId
  });

  sendEvent(response, "session", {
    sessionId: result.sessionId,
    conversation: result.conversation,
    manifest: result.manifest
  });

  for (const step of fullCouncilProgressSteps) {
    sendEvent(response, "progress", {
      ...step,
      mode: "dry-run"
    });
  }

  sendEvent(response, "message", {
    assistantMessage: result.assistantMessage
  });

  sendEvent(response, "done", {
    sessionId: result.sessionId,
    mode: "dry-run"
  });

  response.end();
}

export function createApp() {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host}`);

      if (request.method === "POST" && url.pathname === "/api/chat/stream") {
        const body = JSON.parse(await readBody(request));
        await streamDryRunCouncil(response, body);
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/chat") {
        const body = JSON.parse(await readBody(request));
        const result = await runChatTurn({
          message: body.message,
          sessionId: body.sessionId
        });

        sendJson(response, 200, {
          sessionId: result.sessionId,
          assistantMessage: result.assistantMessage,
          conversation: result.conversation,
          manifest: result.manifest
        });
        return;
      }

      if (request.method === "GET" && url.pathname.startsWith("/data/")) {
        await serveFile(response, projectRoot, url.pathname);
        return;
      }

      if (request.method === "GET") {
        await serveFile(response, publicRoot, url.pathname);
        return;
      }

      response.writeHead(405);
      response.end("Method not allowed");
    } catch (error) {
      sendJson(response, 500, { error: error.message });
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  createApp().listen(port, "127.0.0.1", () => {
    console.log(`Engineering Council running at http://127.0.0.1:${port}`);
  });
}
