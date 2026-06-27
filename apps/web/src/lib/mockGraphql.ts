/**
 * Stand-in for your real GraphQL layer (Apollo, urql, etc.).
 * Replace with: useQuery(GET_CHAT_CONTEXT) from your platform-api.
 */
export interface ChatContextUser {
  id: string;
  name: string;
  app: string;
}

export interface ChatContext {
  user: ChatContextUser;
  permissions: string[];
}

export function getMockChatContext(appName: string): ChatContext {
  return {
    user: {
      id: "demo-user-1",
      name: "Demo User",
      app: appName,
    },
    permissions: ["chat:read", "chat:write"],
  };
}
