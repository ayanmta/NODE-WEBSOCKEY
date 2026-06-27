import { createRuntimeServer } from "@node-websockey/runtime";

const server = createRuntimeServer({
  uiPublicDir: null,
  corsOrigin: "http://localhost:5173",
});

await server.start();
