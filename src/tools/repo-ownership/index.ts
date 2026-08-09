import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getRepositoryOwnership } from './service.js';

export function registerRepositoryOwnershipTool(server: McpServer) {
  server.registerTool(
    'repository_ownership',
    {
      title: 'Repository Ownership',
      description:
        'Analyzes Git ownership. Without target returns repository contributors. With target returns ownership of a specific directory or file.',
      inputSchema: {
        path: z.string().describe('Absolute path of Git repository'),

        target: z.string().optional().describe('Optional relative file or directory path'),
      },
    },

    async ({ path, target }) => {
      const result = await getRepositoryOwnership(path, target);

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
