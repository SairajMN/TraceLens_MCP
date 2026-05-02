import { Snapshot } from '../models/Snapshot.js';
import { DiffResult } from '../models/Diff.js';
import { DashboardData, TimelineEntry } from '../models/Dashboard.js';

export class PrefabClient {
  /**
   * Build complete dashboard data from snapshots and optional diff
   */
  buildDashboardData(
    key: string,
    snapshots: Snapshot[],
    diffResult?: DiffResult | null
  ): DashboardData {
    const sortedSnapshots = [...snapshots].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const summaryCards = this.buildSummaryCards(sortedSnapshots, diffResult);
    const timeline = this.buildTimeline(sortedSnapshots);
      const diffBlocks = diffResult ? this.formatDiffBlocks(diffResult.blocks) : [];
      const selectedSnapshotIds = diffResult ? [diffResult.snapshotIdA, diffResult.snapshotIdB] as [string, string] : null;

    return {
      key,
      summaryCards,
      timeline,
      diffBlocks,
      selectedSnapshotIds,
    };
  }

  /**
   * Build summary statistics cards
   */
  private buildSummaryCards(
    snapshots: Snapshot[],
    diffResult?: DiffResult | null
  ): DashboardData['summaryCards'] {
    const latestSnapshot = snapshots[0] || null;
    const totalSnapshots = snapshots.length;
    const changeCount = diffResult?.summary.totalChanges || 0;
    const lastUpdated = latestSnapshot?.createdAt || new Date().toISOString();

    return {
      latestSnapshotId: latestSnapshot?.id || 'N/A',
      totalSnapshots,
      changeCount,
      lastUpdated,
    };
  }

  /**
   * Build timeline entries
   */
  private buildTimeline(snapshots: Snapshot[]): TimelineEntry[] {
    return snapshots.map((snapshot) => ({
      snapshotId: snapshot.id,
      title: snapshot.title?.substring(0, 80) || 'Untitled',
      fetchedAt: snapshot.fetchedAt,
      contentPreview: this.truncate(snapshot.content, 150),
    }));
  }

  /**
   * Format diff blocks for UI consumption
   */
  private formatDiffBlocks(blocks: DiffResult['blocks']): DashboardData['diffBlocks'] {
    return blocks.map((block, index) => ({
      ...block,
      context: block.context ? this.truncate(block.context, 200) : undefined,
    }));
  }

  /**
   * Generate a human-readable change summary
   */
  getChangeSummary(diffResult: DiffResult): string {
    const { totalChanges, added, removed, changed } = diffResult.summary;
    if (totalChanges === 0) {
      return 'No changes detected';
    }
    return `${added} added, ${removed} removed, ${changed} changed`;
  }

  /**
   * Helper: truncate text with ellipsis
   */
  private truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
}

export const prefabClient = new PrefabClient();
