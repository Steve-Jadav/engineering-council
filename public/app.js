const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const messages = document.querySelector("#messages");
const statusPill = document.querySelector("#sessionStatus");
const artifactEmpty = document.querySelector("#artifactEmpty");
const artifactList = document.querySelector("#artifactList");
const pipeline = document.querySelector("#pipeline");
const progressLog = document.querySelector("#progressLog");
const promptCards = document.querySelectorAll(".prompt-card");

let sessionId = undefined;

function addMessage(role, content) {
  const article = document.createElement("article");
  article.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "You" : "EC";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const paragraph = document.createElement("p");
  paragraph.textContent = content;
  bubble.append(paragraph);

  article.append(avatar, bubble);
  messages.append(article);
  messages.scrollTop = messages.scrollHeight;
}

function setPipelinePrepared() {
  [...pipeline.querySelectorAll("li")].forEach((item, index) => {
    item.classList.toggle("active", index <= 2);
  });
}

function addProgress(step) {
  const item = document.createElement("div");
  item.className = "progress-item";
  item.innerHTML = `<strong></strong><span></span>`;
  item.querySelector("strong").textContent = step.label ?? "Progress";
  item.querySelector("span").textContent = step.detail ?? "";
  progressLog.append(item);
}

function updateArtifacts(data) {
  if (!data.sessionId || !data.manifest) return;

  artifactEmpty.classList.add("hidden");
  artifactList.classList.remove("hidden");
  artifactList.textContent = "";

  const items = [
    ["Session", data.sessionId],
    ["Input", "input.md"],
    ["Manifest", "manifest.json"],
    ["Prompt packets", `${data.manifest.prompts.length} files in prompts/`]
  ];

  items.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "artifact";
    row.innerHTML = `<strong></strong><code></code>`;
    row.querySelector("strong").textContent = label;
    row.querySelector("code").textContent = value;
    artifactList.append(row);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  const button = form.querySelector("button");
  button.disabled = true;
  input.value = "";
  addMessage("user", message);

  try {
    const response = await fetch("/api/chat/stream", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, sessionId })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Chat request failed");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const chunks = buffer.split("\n\n");
      buffer = chunks.pop() ?? "";

      for (const chunk of chunks) {
        const event = chunk
          .split("\n")
          .find((line) => line.startsWith("event: "))
          ?.slice("event: ".length);
        const dataLine = chunk
          .split("\n")
          .find((line) => line.startsWith("data: "))
          ?.slice("data: ".length);

        if (!event || !dataLine) continue;

        const data = JSON.parse(dataLine);

        if (event === "session") {
          sessionId = data.sessionId;
          statusPill.textContent = sessionId;
          updateArtifacts(data);
          setPipelinePrepared();
        }

        if (event === "progress") {
          addProgress(data);
        }

        if (event === "message") {
          addMessage("assistant", data.assistantMessage);
        }
      }
    }
  } catch (error) {
    addMessage("assistant", `I could not prepare the council workspace: ${error.message}`);
  } finally {
    button.disabled = false;
    input.focus();
  }
});

promptCards.forEach((card) => {
  card.addEventListener("click", () => {
    input.value = card.textContent.trim();
    input.focus();
  });
});
