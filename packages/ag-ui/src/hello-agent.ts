import type { AgUiEvent } from "@node-websockey/shared";

export interface AgentRunInput {
  runId: string;
  userMessage: string;
  context?: Record<string, unknown>;
}

/**
 * Minimal hello-world agent that emits AG-UI events.
 * Replace this with real LLM / tool-calling logic later.
 */
export function* runHelloAgent(input: AgentRunInput): Generator<AgUiEvent> {
  const { runId, userMessage, context } = input;
  const now = () => Date.now();

  yield {
    type: "RUN_STARTED",
    runId,
    timestamp: now(),
    payload: { userMessage, context },
  };

  yield {
    type: "TEXT_MESSAGE_START",
    runId,
    timestamp: now(),
    payload: { role: "assistant" },
  };

  const reply = `Hello! You said: "${userMessage}"`;

  for (const word of reply.split(" ")) {
    yield {
      type: "TEXT_MESSAGE_CONTENT",
      runId,
      timestamp: now(),
      payload: { delta: word + " " },
    };
  }

  yield {
    type: "TEXT_MESSAGE_END",
    runId,
    timestamp: now(),
  };

  yield {
    type: "RUN_FINISHED",
    runId,
    timestamp: now(),
    payload: { status: "success" },
  };
}
