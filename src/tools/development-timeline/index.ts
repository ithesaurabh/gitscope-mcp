import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getDevelopmentTimeline } from './service.js';

export function registerDevelopmentTimelineTool(server: McpServer) {
  server.registerTool(
    'development_timeline',

    {
      title: 'Development Timeline',

      description:
        'Analyzes Git history and creates a chronological timeline showing repository evolution, commit activity, contributors, and development phases.',

      inputSchema: {
        path: z.string().describe('Absolute path of the Git repository'),
      },
    },

    async ({ path }) => {
      const timeline = await getDevelopmentTimeline(path);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(timeline, null, 2),
          },
        ],
      };
    },
  );
}
