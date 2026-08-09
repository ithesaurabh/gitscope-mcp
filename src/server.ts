import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerRepositorySummaryTool } from './tools/get-repository-summary/index.js';
import { registerCommitDetailsTool } from './tools/get-commit-details/index.js';
import { registerRepositoryHealthTool } from './tools/repository-health/index.js';
import { registerExplainCommitTool } from './tools/explain-commit/index.js';
import { registerCodeHotspotDetectionTool } from './tools/code-hotspot-detection/index.js';
import { registerDevelopmentTimelineTool } from './tools/development-timeline/index.js';
import { registerRepositoryOwnershipTool } from './tools/repo-ownership/index.js';
import { registerBranchReadinessReportTool } from './tools/branch-readiness-report/index.js';
import { registerSmartDifferenceSummaryTool } from './tools/smart-difference-summary/index.js';

export function createServer() {
  const server = new McpServer({
    name: 'gitscope-mcp',
    version: '1.0.0',
  });

  registerRepositorySummaryTool(server);
  registerCommitDetailsTool(server);
  registerRepositoryHealthTool(server);
  registerExplainCommitTool(server);
  registerCodeHotspotDetectionTool(server);
  registerDevelopmentTimelineTool(server);
  registerRepositoryOwnershipTool(server);
  registerBranchReadinessReportTool(server);
  registerSmartDifferenceSummaryTool(server);
  return server;
}
