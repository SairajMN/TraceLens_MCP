import React from 'react';

interface SummaryCardsProps {
  latestSnapshotId: string;
  totalSnapshots: number;
  changeCount: number;
  lastUpdated: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  latestSnapshotId,
  totalSnapshots,
  changeCount,
  lastUpdated,
}) => {
  const formatDate = (ts: string) => {
    return new Date(ts).toLocaleString();
  };

  const truncateId = (id: string) => id.substring(0, 8) + '...';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Latest ID</div>
        <div className="text-lg font-mono text-blue-400 truncate" title={latestSnapshotId}>
          {truncateId(latestSnapshotId)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Snapshots</div>
        <div className="text-2xl font-bold text-white">{totalSnapshots}</div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Changes</div>
        <div className={`text-2xl font-bold ${changeCount > 0 ? 'text-red-400' : 'text-green-400'}`}>
          {changeCount}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Last Updated</div>
        <div className="text-sm text-gray-300" title={lastUpdated}>
          {formatDate(lastUpdated)}
        </div>
      </div>
    </div>
  );
};
