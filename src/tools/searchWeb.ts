import { webClient } from '../services/webClient.js';
import { z } from 'zod';

export const searchWebTool = {
  name: 'trace.search_web',
  description: 'Search the web for a given query. Returns title, URL, and snippet for each result.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Search query string',
      },
    },
    required: ['query'],
  },
  handler: async (params: { query: string }) => {
    const { query } = params;

    if (!query || typeof query !== 'string') {
      throw new Error('Valid query string is required');
    }

    if (query.length > 500) {
      throw new Error('Query too long (max 500 characters)');
    }

    try {
      const results = await webClient.search(query);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ results }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Search failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
