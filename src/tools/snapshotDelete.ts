import { fileStore } from '../services/fileStore.js';
import { z } from 'zod';

export const snapshotDeleteTool = {
  name: 'trace.snapshot.delete',
  description: 'Delete a specific snapshot by its ID.',
  inputSchema: {
    type: 'object',
    properties: {
      key: {
        type: 'string',
        description: 'Key identifier for the snapshot group',
      },
      snapshotId: {
        type: 'string',
        description: 'Snapshot ID to delete',
      },
    },
    required: ['key', 'snapshotId'],
  },
  handler: async (params: { key: string; snapshotId: string }) => {
    const { key, snapshotId } = params;

    if (!key || key.length === 0) {
      throw new Error('Key is required');
    }

    if (!snapshotId) {
      throw new Error('Snapshot ID is required');
    }

    try {
      await fileStore.initialize();
      const deleted = await fileStore.deleteSnapshot(key, snapshotId);

      if (!deleted) {
        throw new Error(`Snapshot not found: ${snapshotId}`);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ success: true, message: `Snapshot ${snapshotId} deleted` }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        throw error;
      }
      throw new Error(`Delete failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
