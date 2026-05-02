import { fileStore } from '../services/fileStore.js';
import { Snapshot } from '../models/Snapshot.js';
import { llmClient } from '../services/llmClient.js';
import { z } from 'zod';

export const snapshotCreateTool = {
  name: 'trace.snapshot.create',
  description: 'Create a new snapshot by saving webpage content to local storage.',
  inputSchema: {
    type: 'object',
    properties: {
      key: {
        type: 'string',
        description: 'Unique identifier for the snapshot group (e.g., "docs-api", "pricing-page")',
      },
      url: {
        type: 'string',
        description: 'Source URL of the content',
      },
      title: {
        type: 'string',
        description: 'Title of the page',
      },
      content: {
        type: 'string',
        description: 'Clean text content to snapshot',
      },
      fetchedAt: {
        type: 'string',
        description: 'ISO timestamp when content was fetched (optional, auto-generated if absent)',
      },
    },
    required: ['key', 'url', 'title', 'content'],
  },
  handler: async (params: {
    key: string;
    url: string;
    title: string;
    content: string;
    fetchedAt?: string;
  }) => {
    const { key, url, title, content, fetchedAt } = params;

    if (!key || key.length === 0) {
      throw new Error('Key is required');
    }

    if (!url || typeof url !== 'string') {
      throw new Error('Valid URL is required');
    }

    if (!title || typeof title !== 'string') {
      throw new Error('Title is required');
    }

    if (!content || typeof content !== 'string') {
      throw new Error('Content is required');
    }

    const snapshotData: Omit<Snapshot, 'id' | 'createdAt'> = {
      key,
      url,
      title,
      content,
      fetchedAt: fetchedAt || new Date().toISOString(),
    };

    try {
      await fileStore.initialize();
      
      // Add LLM analysis if available
      if (llmClient.isAvailable()) {
        try {
          const analysis = await llmClient.analyzePageContent(title, content);
          (snapshotData as any).analysis = analysis;
        } catch (analysisError) {
          console.warn('LLM analysis failed, proceeding without analysis:', analysisError);
        }
      }
      
      const snapshot = await fileStore.createSnapshot(key, snapshotData);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ snapshot }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`Create snapshot failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
