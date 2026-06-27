export type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  meta?: string;
  streaming?: boolean;
}
