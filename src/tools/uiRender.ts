import { fileStore } from '../services/fileStore.js';
import { diffEngine } from '../services/diffEngine.js';
import { prefabClient } from '../services/prefabClient.js';
import { DashboardData } from '../models/Dashboard.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DASHBOARD_PATH = path.join(__dirname, '../ui/public/dashboard.json');

export const uiRenderTool = {
  name: 'trace.ui.render',
  description: 'Generate dashboard data and write it to a JSON file for the Prefab UI to consume.',
  inputSchema: {
    type: 'object',
    properties: {
      key: {
        type: 'string',
        description: 'Key identifier for the snapshot group to display',
      },
      compareIds: {
        type: 'array',
        items: { type: 'string' },
        minItems: 2,
        maxItems: 2,
        description: 'Optional: [snapshotIdA, snapshotIdB] to highlight specific comparison',
      },
    },
    required: ['key'],
  },
  handler: async (params: { key: string; compareIds?: [string, string] }) => {
    const { key, compareIds } = params;

    if (!key || key.length === 0) {
      throw new Error('Key is required');
    }

    if (compareIds && (!Array.isArray(compareIds) || compareIds.length !== 2)) {
      throw new Error('compareIds must be an array of exactly 2 snapshot IDs');
    }

    try {
      await fileStore.initialize();

      // Load all snapshots for the key
      const snapshots = await fileStore.listSnapshots(key);

      if (snapshots.length === 0) {
        throw new Error(`No snapshots found for key: ${key}`);
      }

      // Compute diff if compareIds provided
      let diffResult = null;
      if (compareIds) {
        const [snapshotA, snapshotB] = await Promise.all(
          compareIds.map(id => fileStore.getSnapshot(key, id))
        );

        if (!snapshotA || !snapshotB) {
          throw new Error('One or both snapshot IDs not found');
        }

        diffResult = await diffEngine.generateDiff(snapshotA, snapshotB);
      } else if (snapshots.length >= 2) {
        // Auto-compare latest two
        diffResult = await diffEngine.generateDiff(snapshots[1], snapshots[0]);
      }

      // Build dashboard data
      const dashboardData: DashboardData = prefabClient.buildDashboardData(
        key,
        snapshots,
        diffResult || undefined
      );

      // Ensure ui/public directory exists
      const publicDir = path.dirname(DASHBOARD_PATH);
      try {
        await fs.mkdir(publicDir, { recursive: true });
      } catch {
        // Directory may already exist
      }

      // Write dashboard JSON
      await fs.writeFile(DASHBOARD_PATH, JSON.stringify(dashboardData, null, 2), 'utf-8');

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              message: `Dashboard data written to ${DASHBOARD_PATH}`,
              dashboard: dashboardData,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      throw new Error(`UI render failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
};
