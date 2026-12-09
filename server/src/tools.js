import { tool } from "langchain";
import { z } from "zod";
import { mcpClient } from "./mcp.js";
import { toView } from "./views.js";

export const sources = [
  "subscriptions",
  "servers",
  "serverMetrics",
  "backups",
  "serverActions",
  "domains",
  "websites",
];

const mcpTools = await mcpClient.getTools();
const execute = mcpTools.find((mcpTool) => mcpTool.name === "hostinger_execute");

async function runOperation(operation, params = {}) {
  const result = await execute.invoke({ operation, params });
  return JSON.parse(result);
}

async function firstServerId() {
  const servers = await runOperation("vps_virtual-machines_list");
  return servers[0].id;
}

const operations = {
  subscriptions: () => runOperation("billing_subscriptions_list"),
  servers: () => runOperation("vps_virtual-machines_list"),
  serverMetrics: async () =>
    runOperation("vps_virtual-machines_metrics", {
      virtualMachineId: await firstServerId(),
      date_from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      date_to: new Date().toISOString(),
    }),
  backups: async () =>
    runOperation("vps_backups_list", { virtualMachineId: await firstServerId() }),
  serverActions: async () =>
    runOperation("vps_actions_list", { virtualMachineId: await firstServerId() }),
  domains: () => runOperation("domains_portfolio_list"),
  websites: () => runOperation("hosting_websites_list"),
};

export async function readData(source) {
  const raw = await operations[source]();
  return toView(source, raw);
}

export const readServerDataTool = tool(async ({ source }) => JSON.stringify(await readData(source)), {
  name: "readServerData",
  description: "Read one kind of data about the user's Hostinger account.",
  schema: z.object({
    source: z.enum(sources).describe("Which data to read."),
  }),
});
