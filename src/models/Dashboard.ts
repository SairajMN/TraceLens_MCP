import { DiffBlock } from './Diff.js';

export interface DashboardData {
  key: string;
  summaryCards: {
    latestSnapshotId: string;
    totalSnapshots: number;
    changeCount: number;
    lastUpdated: string;
  };
  timeline: TimelineEntry[];
  diffBlocks: DiffBlock[];
  selectedSnapshotIds: [string, string] | null;
}

export interface TimelineEntry {
  snapshotId: string;
  title: string;
  fetchedAt: string;
  contentPreview: string;
}
