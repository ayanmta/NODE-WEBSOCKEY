import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "@node-websockey/shared";
import { DEFAULT_PORT } from "@node-websockey/shared";
import { createHelloEvent, handleUserMessage } from "./ag-ui-bridge.js";

const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
};

export interface RuntimeServerOptions {
  port?: number;
  /** Static UI folder. Omit for WebSocket-only (React app served separately). */
  uiPublicDir?: string | null;
  corsOrigin?: string;
}

function setCorsHeaders(res: import("node:http").ServerResponse, origin?: string) {
  if (!origin) return;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

export function createRuntimeServer(options: RuntimeServerOptions = {}) {
  const port = options.port ?? DEFAULT_PORT;
  const uiDir =
    options.uiPublicDir === null
      ? null
      : options.uiPublicDir ??
        join(fileURLToPath(new URL(".", import.meta.url)), "../../ui/public");
  const corsOrigin = options.corsOrigin ?? "http://localhost:5173";

  const httpServer = createServer(async (req, res) => {
    setCorsHeaders(res, corsOrigin);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, service: "agent-runtime" }));
      return;
    }

    if (!uiDir) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Agent runtime — connect via WebSocket at /ws");
      return;
    }

    const url = req.url === "/" ? "/index.html" : req.url ?? "/index.html";
    const filePath = join(uiDir, url);

    try {
      const body = await readFile(filePath);
      const ext = extname(filePath);
      res.writeHead(200, { "Content-Type": MIME[ext] ?? "text/plain" });
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    }
  });

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (socket) => {
    socket.send(JSON.stringify(createHelloEvent()));

    socket.on("message", (raw) => {
      try {
        const message = JSON.parse(raw.toString()) as ClientMessage;
        if (message.kind === "user_message" && message.text.trim()) {
          handleUserMessage(message, (msg) => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify(msg));
            }
          });
        }
      } catch {
        socket.send(
          JSON.stringify({
            kind: "error",
            message: "Invalid message format",
          } satisfies ServerMessage)
        );
      }
    });
  });

  return {
    port,
    httpServer,
    wss,
    start: () =>
      new Promise<void>((resolve) => {
        httpServer.listen(port, () => {
          console.log(`Agent runtime on http://localhost:${port}`);
          console.log(`WebSocket: ws://localhost:${port}/ws`);
          console.log(`Health:    http://localhost:${port}/health`);
          resolve();
        });
      }),
  };
}
