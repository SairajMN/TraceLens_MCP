#!/usr/bin/env bun
/**
 * TraceLens MCP - Demo Workflow Script
 *
 * This script demonstrates the complete workflow:
 * 1. Search the web
 * 2. Fetch a page
 * 3. Create snapshot
 * 4. Create second snapshot (simulating change)
 * 5. Compare snapshots
 * 6. Render UI dashboard
 */

import { fileStore } from './src/services/fileStore.js';
import { webClient } from './src/services/webClient.js';
import { diffEngine } from './src/services/diffEngine.js';
import { prefabClient } from './src/services/prefabClient.js';
import { writeFile } from 'fs/promises';
import * as path from 'path';
import * as fs from 'fs';

const DASHBOARD_PATH = path.join(process.cwd(), 'ui/public/dashboard.json');

async function demo() {
  console.log('='.repeat(60));
  console.log('TraceLens MCP - Demo Workflow');
  console.log('='.repeat(60));

  // Initialize storage
  await fileStore.initialize();
  console.log('✓ Storage initialized');

  // Step 1: Search
  console.log('\n[Step 1] Searching for "rust programming language"...');
  const searchResults = await webClient.search('rust programming language');
  console.log(`✓ Found ${searchResults.length} results`);
  console.log('  Top result:', searchResults[0]?.title);
  console.log('  URL:', searchResults[0]?.url);

  if (searchResults.length === 0) {
    console.log('⚠  No search results, using example URL');
  }

  // Step 2: Fetch
  const targetUrl = searchResults[0]?.url || 'https://www.rust-lang.org';
  console.log(`\n[Step 2] Fetching ${targetUrl}...`);
  let pageData;
  try {
    pageData = await webClient.fetchPage(targetUrl);
    console.log('✓ Fetched successfully');
    console.log(`  Title: ${pageData.title.substring(0, 60)}...`);
    console.log(`  Content size: ${pageData.content.length} characters`);
  } catch (error) {
    console.error('✗ Fetch failed:', error);
    console.log('  Using mock content...');
    pageData = {
      url: targetUrl,
      title: 'Example Page',
      content: 'This is example content for demonstration.\nLine 2.\nLine 3.',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Step 3: Create first snapshot
  const key = 'demo-rust-lang';
  console.log(`\n[Step 3] Creating snapshot with key="${key}"...`);
  const snapshot1 = await fileStore.createSnapshot(key, {
    key,
    url: pageData.url,
    title: pageData.title,
    content: pageData.content,
    fetchedAt: pageData.fetchedAt,
  });
  console.log('✓ Snapshot created:', snapshot1.id.substring(0, 12) + '...');

  // Step 4: Simulate change (modify content slightly)
  console.log('\n[Step 4] Simulating content change...');
  const modifiedContent = pageData.content + '\n\n=== NEW SECTION ===\nThis is new content added after the change.\nMore details here.';
  const snapshot2 = await fileStore.createSnapshot(key, {
    key,
    url: pageData.url,
    title: pageData.title,
    content: modifiedContent,
    fetchedAt: new Date().toISOString(),
  });
  console.log('✓ Second snapshot created:', snapshot2.id.substring(0, 12) + '...');

  // Step 5: Compare
  console.log(`\n[Step 5] Comparing snapshots...`);
  const diff = await diffEngine.generateDiff(snapshot1, snapshot2);
  console.log('✓ Diff generated');
  console.log(`  Added: ${diff.summary.added}, Removed: ${diff.summary.removed}, Changed: ${diff.summary.changed}`);
  console.log(`  Total changes: ${diff.summary.totalChanges}`);

  // Step 6: Render Dashboard
  console.log('\n[Step 6] Rendering dashboard...');
  const snapshots = await fileStore.listSnapshots(key);
  const dashboardData = prefabClient.buildDashboardData(key, snapshots, diff);

  // Ensure public directory exists
  const publicDir = path.dirname(DASHBOARD_PATH);
  if (!fs.existsSync(publicDir)) {
    await fs.mkdir(publicDir, { recursive: true });
  }

  await writeFile(DASHBOARD_PATH, JSON.stringify(dashboardData, null, 2));
  console.log('✓ Dashboard data written to:', DASHBOARD_PATH);

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('Demo Complete!');
  console.log('='.repeat(60));
  console.log('\nTo view the dashboard:');
  console.log('  1. Run: bun run dev:ui');
  console.log('  2. Open: http://localhost:5173');
  console.log('\nSnapshot storage:');
  console.log(`  data/snapshots/${key}/`);
  console.log(`    ├─ ${snapshot1.id.substring(0, 8)}...json`);
  console.log(`    └─ ${snapshot2.id.substring(0, 8)}...json`);
  console.log('\nMCP Tools Available:');
  console.log('  • trace.search_web');
  console.log('  • trace.fetch_page');
  console.log('  • trace.snapshot.create');
  console.log('  • trace.snapshot.list');
  console.log('  • trace.snapshot.compare');
  console.log('  • trace.snapshot.delete');
  console.log('  • trace.ui.render');
  console.log('');
}

demo().catch(err => {
  console.error('Demo failed:', err);
  process.exit(1);
});
