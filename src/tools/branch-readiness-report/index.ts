import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getBranchReadinessReport } from './service.js';

export function registerBranchReadinessReportTool(server: McpServer) {
  server.registerTool(
    'branch_readiness_report',
    {
      title: 'Branch Readiness Report',
      description:
        'Analyzes a Git branch to determine merge or release readiness using working tree state, branch synchronization, and conflict indicators.',

      inputSchema: {
        path: z.string().describe('Absolute path of Git repository'),
        branch: z.string().optional().describe('Optional branch name'),
      },
    },

    async ({ path, branch }) => {
      const result = await getBranchReadinessReport(path, branch);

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
