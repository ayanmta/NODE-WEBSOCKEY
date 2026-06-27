import type { ReactNode } from "react";
import { useAgent, type UseAgentOptions } from "../hooks/useAgent.js";
import { Composer } from "./Composer.js";
import { MessageList } from "./MessageList.js";

export interface ChatPanelProps extends UseAgentOptions {
  title?: string;
  subtitle?: string;
  headerSlot?: ReactNode;
}

const STATUS_LABEL: Record<string, string> = {
  connecting: "Connecting…",
  connected: "Connected",
  disconnected: "Disconnected",
  error: "Error",
};

export function ChatPanel({
  title = "Chat",
  subtitle = "AG-UI powered assistant",
  headerSlot,
  runtimeUrl,
  context,
  onEvent,
}: ChatPanelProps) {
  const { messages, status, sendMessage } = useAgent({
    runtimeUrl,
    context,
    onEvent,
  });

  const disabled = status !== "connected";

  return (
    <section className="cb-shell">
      <header className="cb-header">
        <div>
          <h2 className="cb-header__title">{title}</h2>
          <p className="cb-header__subtitle">{subtitle}</p>
        </div>
        <span className={`cb-status cb-status--${status}`}>
          {STATUS_LABEL[status]}
        </span>
        {headerSlot}
      </header>

      <div className="cb-panel">
        <MessageList messages={messages} />
      </div>

      <Composer onSend={sendMessage} disabled={disabled} />
    </section>
  );
}
