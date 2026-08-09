import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { z } from 'zod';

import { getSmartDifferenceSummary } from './service.js';

export function registerSmartDifferenceSummaryTool(server: McpServer) {
  server.registerTool(
    'smart_difference_summary',

    {
      title: 'Smart Difference Summary',

      description:
        'Analyzes Git differences between branches and returns ranked, context-efficient change summaries with pagination.',

      inputSchema: {
        path: z.string().describe('Absolute path of Git repository'),

        base: z.string().describe('Base branch or commit'),

        target: z.string().optional().describe('Target branch or commit. Defaults to current HEAD'),

        offset: z.number().optional().describe('Pagination offset for changed files'),
      },
    },

    async ({ path, base, target, offset }) => {
      const result = await getSmartDifferenceSummary(path, base, target, offset);

      return {
        content: [
          {
            type: 'text',

            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    },
  );
}
