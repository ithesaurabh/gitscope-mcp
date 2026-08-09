import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { z } from 'zod';

import { explainCommit } from './service.js';

export function registerExplainCommitTool(server: McpServer) {
  server.registerTool(
    'explain_commit',
    {
      title: 'Explain Commit',

      description:
        'Provides detailed context about a Git commit including metadata, changed files, statistics, and paginated diff chunks for AI analysis.',

      inputSchema: {
        path: z.string().describe('Absolute path of the Git repository'),

        commitHash: z.string().describe('Git commit hash (short or full SHA)'),

        offset: z
          .number()
          .optional()
          .describe('Character offset for retrieving the next diff chunk'),
      },
    },

    async ({ path, commitHash, offset }) => {
      const result = await explainCommit(path, commitHash, offset ?? 0);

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
