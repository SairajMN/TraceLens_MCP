import React, { useState, useEffect } from 'react';
import { SummaryCards } from './components/SummaryCards';
import { Timeline } from './components/Timeline';
import { DiffViewer } from './components/DiffViewer';
import { ActionPanel } from './components/ActionPanel';

interface DashboardData {
  key: string;
  summaryCards: {
    latestSnapshotId: string;
    totalSnapshots: number;
    changeCount: number;
    lastUpdated: string;
  };
  timeline: Array<{
    snapshotId: string;
    title: string;
    fetchedAt: string;
    contentPreview: string;
  }>;
  diffBlocks: Array<{
    type: string;
    before?: string;
    after?: string;
    context?: string;
    lineNumberBefore?: number;
    lineNumberAfter?: number;
  }>;
  selectedSnapshotIds: [string, string] | null;
}

const API_BASE = '/dashboard.json';

function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<'latest' | 'custom'>('latest');
  const [customCompareIds, setCustomCompareIds] = useState<[string, string] | null>(null);

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_BASE + '?t=' + Date.now(), {
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const dashboardData = await response.json();
      setData(dashboardData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Initial load + polling
  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  // Get selected snapshot for action panel
  const getSelectedSnapshot = () => {
    if (!data || !selectedSnapshotId) return null;
    const entry = data.timeline.find(t => t.snapshotId === selectedSnapshotId);
    if (!entry) return null;
    return {
      id: entry.snapshotId,
      title: entry.title,
      url: '', // Would need to fetch from snapshot store
    };
  };

  // Action handlers
  const handleRescan = async () => {
    if (!data || !selectedSnapshotId) return;
    // Could trigger MCP call via server endpoint
    alert('Rescan triggered - would refetch the source URL');
  };

  const handleSave = async () => {
    if (!data || !selectedSnapshotId) return;
    alert('Save triggered - would create a new snapshot');
  };

  const handleDelete = async () => {
    if (!data || !selectedSnapshotId) return;
    if (confirm('Delete this snapshot?')) {
      alert('Delete triggered - would remove the snapshot');
    }
  };

  const handleOpenSource = () => {
    // Would need URL stored in timeline entry or fetched separately
    alert('Open Source triggered - would open the source URL in browser');
  };

  // Determine which diff blocks to show
  const displayDiffBlocks = data?.diffBlocks || [];
  const displaySnapshotIds = data?.selectedSnapshotIds || null;

  return (
    <div className="min-h-screen bg-gray-950 p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">TraceLens</h1>
        <p className="text-gray-400 text-sm mt-1">Track, store, compare, visualize change</p>
      </header>

      {loading && !data && (
        <div className="text-center py-20 text-gray-400">Loading dashboard...</div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-500 text-red-200 p-4 rounded mb-6">
          Error loading dashboard: {error}
          <button
            onClick={fetchDashboard}
            className="ml-4 px-3 py-1 bg-red-800 hover:bg-red-700 rounded text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {data && (
        <>
          {/* Summary Cards */}
          <section className="mb-6">
            <SummaryCards
              latestSnapshotId={data.summaryCards.latestSnapshotId}
              totalSnapshots={data.summaryCards.totalSnapshots}
              changeCount={data.summaryCards.changeCount}
              lastUpdated={data.summaryCards.lastUpdated}
            />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Timeline */}
            <aside className="lg:col-span-1">
              <Timeline
                entries={data.timeline}
                selectedIds={displaySnapshotIds}
                onSelectSnapshot={setSelectedSnapshotId}
              />
            </aside>

            {/* Main Area: Diff Viewer */}
            <main className="lg:col-span-2">
              <DiffViewer
                blocks={displayDiffBlocks}
                snapshotIdA={displaySnapshotIds?.[0]}
                snapshotIdB={displaySnapshotIds?.[1]}
              />
            </main>
          </div>

          {/* Action Panel */}
          <section className="mt-6">
            <ActionPanel
              selectedSnapshot={getSelectedSnapshot()}
              onRescan={handleRescan}
              onSave={handleSave}
              onDelete={handleDelete}
              onOpenSource={handleOpenSource}
            />
          </section>
        </>
      )}

      {/* Refresh button */}
      <div className="fixed bottom-6 right-6">
        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="p-3 bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg transition-colors disabled:opacity-50"
          title="Refresh dashboard"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default App;
