import { fileStore } from '../services/fileStore.js';
import { Snapshot } from '../models/Snapshot.js';
import { z } from 'zod';

export const snapshotListTool = {
  name: 'trace.snapshot.list',
  description: 'List all snapshots for a given key, ordered by creation date (newest first).',
  inputSchema: {
    type: 'object',
    properties: {
      key: {
        type: 'string',
        description: 'Key identifier for the snapshot group',
      },
    },
    required: ['key'],
  },
  handler: async (params: { key: string }) => {
    const { key } = params;

    if (!key || key.length === 0) {
      throw new Error('Key is required');
    }

    try {
      await fileStore.initialize();
      const snapshots = await fileStore.listSnapshots(key);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ snapshots }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`List snapshots failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
