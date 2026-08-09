import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { z } from 'zod';

import { getRepositoryHealth } from './service.js';

export function registerRepositoryHealthTool(server: McpServer) {
  server.registerTool(
    'get_repository_health',
    {
      title: 'Repository Health',

      description:
        'Analyzes the health of a local Git repository using Git history, repository structure, technology detection, tests, documentation, dependency manifests, and large file detection. Provide an absolute path to the repository.',

      inputSchema: {
        path: z.string().describe('Absolute path of the Git repository'),
      },
    },

    async ({ path }) => {
      const health = await getRepositoryHealth(path);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(health, null, 2),
          },
        ],
      };
    },
  );
}
