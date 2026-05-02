export type ChangeType = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffBlock {
  type: ChangeType;
  before?: string;
  after?: string;
  context?: string;
  lineNumberBefore?: number;
  lineNumberAfter?: number;
}

export interface DiffResult {
  snapshotIdA: string;
  snapshotIdB: string;
  generatedAt: string;
  blocks: DiffBlock[];
  summary: {
    added: number;
    removed: number;
    changed: number;
    totalChanges: number;
  };
}

export interface DiffSummary {
  totalAdded: number;
  totalRemoved: number;
  totalChanged: number;
}
