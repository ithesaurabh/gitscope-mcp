import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { getRepositorySummary } from "./service.js";

export function registerRepositorySummaryTool(server: McpServer) {
    server.registerTool(
        "get_repository_summary",
        {
            title: "Repository Summary",
            description:
                "Analyzes a local Git repository accessible by the MCP server. Provide an absolute path to the repository.",
            inputSchema: {
                path: z
                    .string()
                    .describe(
                        "Absolute path of the Git repository"
                    ),
            },
        },
        async ({ path }) => {
            const summary = await getRepositorySummary(path);

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(summary, null, 2),
                    },
                ],
            };
        }
    );
}