import React from 'react';

export type ChangeType = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffBlock {
  type: ChangeType;
  before?: string;
  after?: string;
  context?: string;
  lineNumberBefore?: number;
  lineNumberAfter?: number;
}

interface DiffViewerProps {
  blocks: DiffBlock[];
  snapshotIdA?: string;
  snapshotIdB?: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  blocks,
  snapshotIdA,
  snapshotIdB,
}) => {
  const getBlockStyle = (type: ChangeType) => {
    switch (type) {
      case 'added':
        return 'bg-green-900/30 border-l-4 border-green-500';
      case 'removed':
        return 'bg-red-900/30 border-l-4 border-red-500';
      case 'changed':
        return 'bg-yellow-900/30 border-l-4 border-yellow-500';
      default:
        return 'bg-gray-800/30';
    }
  };

  const getTypeLabel = (type: ChangeType) => {
    switch (type) {
      case 'added':
        return '+ ADDED';
      case 'removed':
        return '- REMOVED';
      case 'changed':
        return '~ CHANGED';
      default:
        return '  CONTEXT';
    }
  };

  const getTypeColor = (type: ChangeType) => {
    switch (type) {
      case 'added':
        return 'text-green-400';
      case 'removed':
        return 'text-red-400';
      case 'changed':
        return 'text-yellow-400';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 h-full overflow-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Diff Viewer</h3>
        <div className="text-xs text-gray-500">
          {snapshotIdA ? `${snapshotIdA.substring(0, 8)}...` : ''} →{' '}
          {snapshotIdB ? `${snapshotIdB.substring(0, 8)}...` : ''}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className="text-gray-500 italic">No changes detected</div>
      ) : (
        <pre className="text-sm font-mono leading-relaxed">
          {blocks.map((block, index) => (
            <div
              key={index}
              className={`${getBlockStyle(block.type)} p-2 my-1 rounded`}
            >
              <div className="flex items-center mb-1">
                <span className={`text-xs font-bold ${getTypeColor(block.type)}`}>
                  {getTypeLabel(block.type)}
                </span>
                {(block.lineNumberBefore || block.lineNumberAfter) && (
                  <span className="ml-auto text-xs text-gray-500">
                    {block.lineNumberBefore ? `Ln ${block.lineNumberBefore}` : ''}
                    {block.lineNumberBefore && block.lineNumberAfter ? ' / ' : ''}
                    {block.lineNumberAfter ? `Ln ${block.lineNumberAfter}` : ''}
                  </span>
                )}
              </div>

              {block.before && (
                <div className="text-red-300 mb-1 whitespace-pre-wrap break-all">
                  {block.before}
                </div>
              )}
              {block.after && (
                <div className="text-green-300 whitespace-pre-wrap break-all">
                  {block.after}
                </div>
              )}
              {block.context && block.type === 'unchanged' && (
                <div className="text-gray-400 whitespace-pre-wrap break-all opacity-60">
                  {block.context}
                </div>
              )}
            </div>
          ))}
        </pre>
      )}
    </div>
  );
};
