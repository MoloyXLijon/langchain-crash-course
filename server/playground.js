import { mcpClient } from "./src/mcp.js";

const tools = await mcpClient.getTools();
const search = tools.find((tool) => tool.name === "hostinger_search");

const queries = [
  "environment variables",
  "domain authorization code",
  "website file content",
];

for (const query of queries) {
  const result = await search.invoke({ query, limit: 1 });
  for (const operation of JSON.parse(result)) {
    console.log(operation.operation, "readOnly:", operation.readOnly);
  }
}

await mcpClient.close();
