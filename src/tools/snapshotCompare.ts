import { fileStore } from '../services/fileStore.js';
import { diffEngine } from '../services/diffEngine.js';
import { llmClient } from '../services/llmClient.js';
import { DiffResult } from '../models/Diff.js';
import { z } from 'zod';

export const snapshotCompareTool = {
  name: 'trace.snapshot.compare',
  description: 'Compare two snapshots by ID and return a structured diff of changes.',
  inputSchema: {
    type: 'object',
    properties: {
      key: {
        type: 'string',
        description: 'Key identifier for the snapshot group',
      },
      snapshotIdA: {
        type: 'string',
        description: 'First snapshot ID (older/baseline)',
      },
      snapshotIdB: {
        type: 'string',
        description: 'Second snapshot ID (newer/comparison)',
      },
    },
    required: ['key', 'snapshotIdA', 'snapshotIdB'],
  },
  handler: async (params: {
    key: string;
    snapshotIdA: string;
    snapshotIdB: string;
  }) => {
    const { key, snapshotIdA, snapshotIdB } = params;

    if (!key || key.length === 0) {
      throw new Error('Key is required');
    }

    if (!snapshotIdA || !snapshotIdB) {
      throw new Error('Both snapshot IDs are required');
    }

    if (snapshotIdA === snapshotIdB) {
      throw new Error('Cannot compare a snapshot with itself');
    }

    try {
      await fileStore.initialize();

      const [snapshotA, snapshotB] = await Promise.all([
        fileStore.getSnapshot(key, snapshotIdA),
        fileStore.getSnapshot(key, snapshotIdB),
      ]);

      if (!snapshotA) {
        throw new Error(`Snapshot A not found: ${snapshotIdA}`);
      }
      if (!snapshotB) {
        throw new Error(`Snapshot B not found: ${snapshotIdB}`);
      }

      const diffResult: DiffResult = await diffEngine.generateDiff(snapshotA, snapshotB);

      // Add LLM change summary if available
      let changeSummary = null;
      if (llmClient.isAvailable()) {
        try {
          changeSummary = await llmClient.generateChangeSummary(snapshotA.content, snapshotB.content);
        } catch (summaryError) {
          console.warn('LLM change summary failed, proceeding without:', summaryError);
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ diff: diffResult, summary: changeSummary }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('not found')) {
        throw error;
      }
      throw new Error(`Compare failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
