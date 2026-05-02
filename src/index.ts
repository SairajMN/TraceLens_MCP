import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { searchWebTool } from './tools/searchWeb.js';
import { fetchPageTool } from './tools/fetchPage.js';
import { snapshotCreateTool } from './tools/snapshotCreate.js';
import { snapshotListTool } from './tools/snapshotList.js';
import { snapshotCompareTool } from './tools/snapshotCompare.js';
import { snapshotDeleteTool } from './tools/snapshotDelete.js';
import { uiRenderTool } from './tools/uiRender.js';

import { fileStore } from './services/fileStore.js';

async function main() {
  // Initialize storage
  await fileStore.initialize();
  console.error('TraceLens MCP server starting...');

  const server = new Server(
    {
      name: 'tracelens-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Register all tools
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      searchWebTool,
      fetchPageTool,
      snapshotCreateTool,
      snapshotListTool,
      snapshotCompareTool,
      snapshotDeleteTool,
      uiRenderTool,
    ],
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
      case 'trace.search_web':
        return searchWebTool.handler(args as { query: string });

      case 'trace.fetch_page':
        return fetchPageTool.handler(args as { url: string });

      case 'trace.snapshot.create':
        return snapshotCreateTool.handler(args as {
          key: string;
          url: string;
          title: string;
          content: string;
          fetchedAt?: string;
        });

      case 'trace.snapshot.list':
        return snapshotListTool.handler(args as { key: string });

      case 'trace.snapshot.compare':
        return snapshotCompareTool.handler(args as {
          key: string;
          snapshotIdA: string;
          snapshotIdB: string;
        });

      case 'trace.snapshot.delete':
        return snapshotDeleteTool.handler(args as { key: string; snapshotId: string });

      case 'trace.ui.render':
        return uiRenderTool.handler(args as {
          key: string;
          compareIds?: [string, string];
        });

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  });

  // Handle errors
  server.onerror = (error) => {
    console.error('MCP Server error:', error);
  };

  // Start transport
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('TraceLens MCP server running on stdio');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
