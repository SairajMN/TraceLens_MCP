import React from 'react';

interface TimelineEntry {
  snapshotId: string;
  title: string;
  fetchedAt: string;
  contentPreview: string;
}

interface TimelineProps {
  entries: TimelineEntry[];
  selectedIds: [string, string] | null;
  onSelectSnapshot: (id: string) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  entries,
  selectedIds,
  onSelectSnapshot,
}) => {
  const formatDate = (ts: string) => {
    return new Date(ts).toLocaleString();
  };

  const truncateId = (id: string) => id.substring(0, 10) + '...';

  const isSelected = (id: string) => {
    return selectedIds && selectedIds.includes(id);
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Timeline</h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {entries.map((entry) => (
          <div
            key={entry.snapshotId}
            onClick={() => onSelectSnapshot(entry.snapshotId)}
            className={`
              p-3 border rounded cursor-pointer transition-colors
              ${isSelected(entry.snapshotId)
                ? 'border-blue-500 bg-blue-900/20'
                : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
              }
            `}
          >
            <div className="flex items-start justify-between mb-1">
              <span className="text-xs font-mono text-gray-400" title={entry.snapshotId}>
                {truncateId(entry.snapshotId)}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(entry.fetchedAt)}
              </span>
            </div>
            <div className="text-sm text-gray-200 truncate">{entry.title}</div>
            <div className="text-xs text-gray-500 mt-1 truncate">{entry.contentPreview}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
