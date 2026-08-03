import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerRepositorySummaryTool } from "./tools/get-repository-summary/index.js";

export function createServer() {
    const server = new McpServer({
        name: "gitscope-mcp",
        version: "1.0.0",
    });

    registerRepositorySummaryTool(server);

    return server;
}