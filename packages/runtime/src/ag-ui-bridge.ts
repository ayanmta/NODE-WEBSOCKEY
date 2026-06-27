import { runHelloAgent } from "@node-websockey/ag-ui";
import type { AgUiEvent, ClientMessage, ServerMessage } from "@node-websockey/shared";
import { randomUUID } from "node:crypto";

export type SendFn = (message: ServerMessage) => void;

/**
 * Bridges user input → agent run → AG-UI event stream.
 */
export function handleUserMessage(
  message: ClientMessage,
  send: SendFn
): void {
  const runId = randomUUID();

  for (const event of runHelloAgent({
    runId,
    userMessage: message.text,
    context: message.context,
  })) {
    send({ kind: "ag_ui_event", event });
  }
}

export function createHelloEvent(): ServerMessage {
  const event: AgUiEvent = {
    type: "RUN_STARTED",
    runId: "boot",
    timestamp: Date.now(),
    payload: { message: "Node-WebSockey runtime is ready" },
  };

  return { kind: "hello", event, text: "Hello from runtime" };
}
