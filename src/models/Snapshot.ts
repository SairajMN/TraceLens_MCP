export interface Snapshot {
  id: string;
  key: string;
  url: string;
  title: string;
  content: string;
  fetchedAt: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
  analysis?: {
    summary: string;
    keyPoints: string[];
    categories: string[];
  };
}

export interface SnapshotSummary {
  key: string;
  count: number;
  latestSnapshotId: string | null;
  latestFetchedAt: string | null;
}
