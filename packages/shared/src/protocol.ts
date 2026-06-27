/**
 * AG-UI inspired event protocol.
 * This layer speaks the same "language" between agent, runtime, and UI.
 */

export type ClientRole = "ui" | "agent";

export type AgUiEventType =
  | "RUN_STARTED"
  | "TEXT_MESSAGE_START"
  | "TEXT_MESSAGE_CONTENT"
  | "TEXT_MESSAGE_END"
  | "RUN_FINISHED";

export interface AgUiEvent {
  type: AgUiEventType;
  runId: string;
  timestamp: number;
  payload?: Record<string, unknown>;
}

export interface ClientMessage {
  kind: "user_message";
  text: string;
  context?: Record<string, unknown>;
}

export interface ServerMessage {
  kind: "ag_ui_event" | "hello" | "error";
  event?: AgUiEvent;
  text?: string;
  message?: string;
}

export const DEFAULT_PORT = 3001;
