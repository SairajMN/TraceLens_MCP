import { webClient } from '../services/webClient.js';
import { z } from 'zod';

export const fetchPageTool = {
  name: 'trace.fetch_page',
  description: 'Fetch and extract clean text content from a webpage URL.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        format: 'uri',
        description: 'URL of the webpage to fetch',
      },
    },
    required: ['url'],
  },
  handler: async (params: { url: string }) => {
    const { url } = params;

    if (!url || typeof url !== 'string') {
      throw new Error('Valid URL is required');
    }

    try {
      new URL(url);
    } catch {
      throw new Error('Invalid URL format');
    }

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      throw new Error('URL must start with http:// or https://');
    }

    try {
      const result = await webClient.fetchPage(url);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Fetch failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
