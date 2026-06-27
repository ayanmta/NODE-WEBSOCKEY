const statusEl = document.getElementById("status");
const logEl = document.getElementById("log");
const formEl = document.getElementById("form");
const inputEl = document.getElementById("input");

/** @type {WebSocket | null} */
let socket = null;

/** @type {Map<string, HTMLElement>} */
const streamingMessages = new Map();

function setStatus(state, label) {
  statusEl.textContent = label;
  statusEl.className = `status status--${state}`;
}

function appendEntry(kind, text, meta) {
  const entry = document.createElement("div");
  entry.className = `entry entry--${kind}`;

  if (meta) {
    const metaEl = document.createElement("div");
    metaEl.className = "entry__meta";
    metaEl.textContent = meta;
    entry.appendChild(metaEl);
  }

  const body = document.createElement("div");
  body.textContent = text;
  entry.appendChild(body);

  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
  return body;
}

function connect() {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  socket = new WebSocket(`${protocol}//${location.host}/ws`);

  socket.addEventListener("open", () => {
    setStatus("connected", "Connected");
    appendEntry("system", "WebSocket connected to runtime.", "system");
  });

  socket.addEventListener("close", () => {
    setStatus("error", "Disconnected");
    appendEntry("system", "Connection closed. Refresh to retry.", "system");
  });

  socket.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);

    if (msg.kind === "hello") {
      appendEntry("system", msg.text ?? "Hello from server", "runtime");
      return;
    }

    if (msg.kind === "error") {
      appendEntry("system", msg.message ?? "Unknown error", "error");
      return;
    }

    if (msg.kind === "ag_ui_event" && msg.event) {
      handleAgUiEvent(msg.event);
    }
  });
}

function handleAgUiEvent(event) {
  const { type, runId, payload } = event;

  switch (type) {
    case "RUN_STARTED":
      appendEntry("system", `Run ${runId.slice(0, 8)}… started`, "ag-ui");
      break;

    case "TEXT_MESSAGE_START": {
      const body = appendEntry("agent", "", "assistant");
      streamingMessages.set(runId, body);
      break;
    }

    case "TEXT_MESSAGE_CONTENT": {
      const body = streamingMessages.get(runId);
      if (body && payload?.delta) {
        body.textContent += payload.delta;
        logEl.scrollTop = logEl.scrollHeight;
      }
      break;
    }

    case "TEXT_MESSAGE_END":
      streamingMessages.delete(runId);
      break;

    case "RUN_FINISHED":
      appendEntry("system", `Run ${runId.slice(0, 8)}… finished`, "ag-ui");
      break;
  }
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = inputEl.value.trim();
  if (!text || !socket || socket.readyState !== WebSocket.OPEN) return;

  appendEntry("user", text, "you");
  socket.send(JSON.stringify({ kind: "user_message", text }));
  inputEl.value = "";
});

connect();
