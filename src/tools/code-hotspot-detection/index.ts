import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getCodeHotspots } from './service.js';

export function registerCodeHotspotDetectionTool(server: McpServer) {
  server.registerTool(
    'code_hotspot_detection',
    {
      title: 'Code Hotspot Detection',

      description:
        'Analyzes Git history to identify files that are frequently changed and have high code churn. Returns ranked files with activity statistics and hotspot risk levels.',

      inputSchema: {
        path: z.string().describe('Absolute path of the Git repository'),
      },
    },

    async ({ path }) => {
      const hotspots = await getCodeHotspots(path);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(hotspots, null, 2),
          },
        ],
      };
    },
  );
}
