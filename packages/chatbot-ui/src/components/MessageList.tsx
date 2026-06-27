import type { ChatMessage } from "../types.js";

export interface MessageListProps {
  messages: ChatMessage[];
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <div className="cb-log" aria-live="polite">
      {messages.map((message) => (
        <article
          key={message.id}
          className={`cb-entry cb-entry--${message.role}${message.streaming ? " cb-entry--streaming" : ""}`}
        >
          {message.meta ? (
            <div className="cb-entry__meta">{message.meta}</div>
          ) : null}
          <div className="cb-entry__body">
            {message.content}
            {message.streaming ? <span className="cb-cursor">▍</span> : null}
          </div>
        </article>
      ))}
    </div>
  );
}
