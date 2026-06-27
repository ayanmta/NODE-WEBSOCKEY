import { useCallback, useEffect, useRef, useState } from "react";
import type { AgUiEvent, ClientMessage, ServerMessage } from "@node-websockey/shared";
import type { ChatMessage, ConnectionStatus } from "../types.js";

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface UseAgentOptions {
  runtimeUrl?: string;
  context?: Record<string, unknown>;
  onEvent?: (event: AgUiEvent) => void;
}

export interface UseAgentResult {
  messages: ChatMessage[];
  status: ConnectionStatus;
  sendMessage: (text: string) => void;
  clearMessages: () => void;
}

export function useAgent(options: UseAgentOptions = {}): UseAgentResult {
  const { runtimeUrl, context, onEvent } = options;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  const socketRef = useRef<WebSocket | null>(null);
  const streamingRef = useRef<Map<string, string>>(new Map());
  const contextRef = useRef(context);
  contextRef.current = context;

  const appendMessage = useCallback((message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const patchMessage = useCallback((id: string, patch: Partial<ChatMessage>) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, ...patch } : msg))
    );
  }, []);

  const handleAgUiEvent = useCallback(
    (event: AgUiEvent) => {
      onEvent?.(event);

      const { type, runId, payload } = event;

      switch (type) {
        case "RUN_STARTED":
          appendMessage({
            id: createId(),
            role: "system",
            content: `Run ${runId.slice(0, 8)}… started`,
            meta: "ag-ui",
          });
          break;

        case "TEXT_MESSAGE_START": {
          const id = createId();
          streamingRef.current.set(runId, id);
          appendMessage({
            id,
            role: "assistant",
            content: "",
            meta: "assistant",
            streaming: true,
          });
          break;
        }

        case "TEXT_MESSAGE_CONTENT": {
          const messageId = streamingRef.current.get(runId);
          const delta = payload?.delta;
          if (messageId && typeof delta === "string") {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === messageId
                  ? { ...msg, content: msg.content + delta }
                  : msg
              )
            );
          }
          break;
        }

        case "TEXT_MESSAGE_END": {
          const messageId = streamingRef.current.get(runId);
          if (messageId) {
            patchMessage(messageId, { streaming: false });
            streamingRef.current.delete(runId);
          }
          break;
        }

        case "RUN_FINISHED":
          appendMessage({
            id: createId(),
            role: "system",
            content: `Run ${runId.slice(0, 8)}… finished`,
            meta: "ag-ui",
          });
          break;
      }
    },
    [appendMessage, onEvent, patchMessage]
  );

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url =
      runtimeUrl ??
      `${protocol}//${window.location.host}/ws`;

    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.addEventListener("open", () => {
      setStatus("connected");
      appendMessage({
        id: createId(),
        role: "system",
        content: "Connected to agent runtime.",
        meta: "runtime",
      });
    });

    socket.addEventListener("close", () => {
      setStatus("disconnected");
    });

    socket.addEventListener("error", () => {
      setStatus("error");
    });

    socket.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data as string) as ServerMessage;

      if (msg.kind === "hello") {
        appendMessage({
          id: createId(),
          role: "system",
          content: msg.text ?? "Hello from runtime",
          meta: "runtime",
        });
        return;
      }

      if (msg.kind === "error") {
        appendMessage({
          id: createId(),
          role: "system",
          content: msg.message ?? "Unknown error",
          meta: "error",
        });
        return;
      }

      if (msg.kind === "ag_ui_event" && msg.event) {
        handleAgUiEvent(msg.event);
      }
    });

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [appendMessage, handleAgUiEvent, runtimeUrl]);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      const socket = socketRef.current;
      if (!trimmed || !socket || socket.readyState !== WebSocket.OPEN) return;

      appendMessage({
        id: createId(),
        role: "user",
        content: trimmed,
        meta: "you",
      });

      const payload: ClientMessage = {
        kind: "user_message",
        text: trimmed,
        context: contextRef.current,
      };

      socket.send(JSON.stringify(payload));
    },
    [appendMessage]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    streamingRef.current.clear();
  }, []);

  return { messages, status, sendMessage, clearMessages };
}
