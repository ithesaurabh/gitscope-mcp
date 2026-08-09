import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getCommitDetailsService } from './service.js';

export function registerCommitDetailsTool(server: McpServer) {
  server.registerTool(
    'get_commit_details',
    {
      title: 'Commit Details',
      description:
        'Analyzes a specific Git commit from a local repository. Provide repository path and commit hash.',

      inputSchema: {
        path: z.string().describe('Absolute path of the Git repository'),

        commitHash: z.string().describe('Git commit hash (short or full SHA)'),
      },
    },

    async ({ path, commitHash }) => {
      const details = await getCommitDetailsService(path, commitHash);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(details, null, 2),
          },
        ],
      };
    },
  );
}
