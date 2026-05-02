import React from 'react';

interface ActionPanelProps {
  selectedSnapshot: {
    id: string;
    url: string;
    title: string;
  } | null;
  onRescan: () => void;
  onSave: () => void;
  onDelete: () => void;
  onOpenSource: () => void;
}

export const ActionPanel: React.FC<ActionPanelProps> = ({
  selectedSnapshot,
  onRescan,
  onSave,
  onDelete,
  onOpenSource,
}) => {
  if (!selectedSnapshot) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Actions</h3>
        <p className="text-sm text-gray-500 italic">Select a snapshot from the timeline to view actions</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center">
        <span className="truncate" title={selectedSnapshot.title}>
          {selectedSnapshot.title.substring(0, 50)}...
        </span>
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          onClick={onRescan}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors"
        >
          Rescan
        </button>
        <button
          onClick={onSave}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded transition-colors"
        >
          Save Snapshot
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors"
        >
          Delete
        </button>
        <button
          onClick={onOpenSource}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded transition-colors"
        >
          Open Source
        </button>
      </div>

      <div className="mt-3 text-xs text-gray-500 font-mono truncate">
        <span className="text-gray-600">URL:</span> {selectedSnapshot.url}
      </div>
    </div>
  );
};
