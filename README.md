# Node-WebSockey

Starter monorepo mirroring a **multi-repo** setup:

| Real repo (later) | This folder | Role |
|---|---|---|
| `agent-runtime` | `packages/runtime` + `packages/ag-ui` + `apps/server` | WebSocket + AG-UI agent |
| `chatbot-ui` | `packages/chatbot-ui` | Shared React chat design system |
| `react-app-*` | `apps/web` | One of your 3 React apps |
| `platform-api` | `apps/web/src/lib/mockGraphql.ts` | GraphQL placeholder |

## Architecture

```
apps/web (React)          apps/server (boot)
     │                           │
     │  npm @node-websockey/     │
     │  chatbot-ui               │
     ▼                           ▼
packages/chatbot-ui ──WS──► packages/runtime ──► packages/ag-ui
     │                           │
     └──── types ────────────────┴──► packages/shared
```

## Quick start

```bash
npm install
npm run dev
```

- **React app:** http://localhost:5173  
- **Agent runtime:** ws://localhost:3001/ws (proxied via Vite as `/ws`)  
- **Health check:** http://localhost:3001/health  

Type a message in the chat — AG-UI events stream from `packages/ag-ui` through the runtime to `chatbot-ui`.

## Folder structure

```
NODE-WEBSOCKEY/
├── apps/
│   ├── server/                 # Starts agent-runtime (WebSocket only)
│   └── web/                    # React app (hello world)
├── packages/
│   ├── shared/                 # AG-UI protocol types
│   ├── ag-ui/                  # Agent logic (hello-world generator)
│   ├── runtime/                # WebSocket server + bridge
│   ├── chatbot-ui/             # Shared React chat components + useAgent
│   └── ui/                     # Legacy static HTML demo (optional)
└── package.json
```

## Packages

### `@node-websockey/chatbot-ui` (shared across your 3 apps)

```tsx
import { ChatPanel } from "@node-websockey/chatbot-ui";
import "@node-websockey/chatbot-ui/styles.css";

<ChatPanel
  context={{ userId: "...", app: "app-1" }}
  runtimeUrl={import.meta.env.VITE_AGENT_WS_URL}
/>
```

Exports: `ChatPanel`, `Composer`, `MessageList`, `useAgent`.

### `@node-websockey/ag-ui` (agent brain)

Replace `runHelloAgent` with OpenAI / LangChain. Must emit AG-UI events.

### `apps/web` (React app template)

Copy this folder when creating `react-app-2`, `react-app-3`. Replace `mockGraphql.ts` with your real GraphQL client.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Agent runtime + React app together |
| `npm run dev:runtime` | WebSocket server only |
| `npm run dev:web` | React app only |
| `npm run build` | Build all packages + web app |

## Splitting into separate repos later

1. Publish `@yourco/chatbot-ui` from `packages/chatbot-ui`
2. Publish `@yourco/ag-ui-protocol` from `packages/shared`
3. Move `apps/server` + agent packages → `agent-runtime` repo
4. Copy `apps/web` → each React app repo, install published packages

## Env vars (apps/web)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_APP_NAME` | `app-hello` | Simulates which of your 3 apps |
| `VITE_AGENT_WS_URL` | `/ws` (Vite proxy) | Agent WebSocket URL |
