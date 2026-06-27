import { ChatPanel } from "@node-websockey/chatbot-ui";
import "@node-websockey/chatbot-ui/styles.css";
import { getMockChatContext } from "./lib/mockGraphql.js";

const appName = import.meta.env.VITE_APP_NAME ?? "app-hello";
const chatContext = getMockChatContext(appName);

export function App() {
  return (
    <div className="app">
      <aside className="app__sidebar">
        <p className="app__label">React app (hello world)</p>
        <h1>{appName}</h1>
        <p className="app__hint">
          This simulates one of your 3 React apps. User context would normally
          come from your GraphQL API.
        </p>
        <dl className="app__meta">
          <div>
            <dt>User</dt>
            <dd>{chatContext.user.name}</dd>
          </div>
          <div>
            <dt>App</dt>
            <dd>{chatContext.user.app}</dd>
          </div>
          <div>
            <dt>GraphQL</dt>
            <dd>mockGraphql.ts</dd>
          </div>
          <div>
            <dt>Agent</dt>
            <dd>ws via Vite proxy → :3001</dd>
          </div>
        </dl>
      </aside>

      <main className="app__main">
        <ChatPanel
          title="Assistant"
          subtitle="Shared @node-websockey/chatbot-ui package"
          context={{
            userId: chatContext.user.id,
            app: chatContext.user.app,
            permissions: chatContext.permissions,
          }}
          runtimeUrl={import.meta.env.VITE_AGENT_WS_URL}
        />
      </main>
    </div>
  );
}
