import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { fileURLToPath } from "node:url";
import { requireEnv } from "./env.js";

const apiToken = requireEnv("HOSTINGER_API_TOKEN");

export const mcpClient = new MultiServerMCPClient({
  mcpServers: {
    hostinger: {
      transport: "stdio",
      // Run the installed package directly, including on Windows.
      command: process.execPath,
      args: [fileURLToPath(import.meta.resolve("hostinger-api-mcp"))],
      env: { API_TOKEN: apiToken },
    },
  },
});
