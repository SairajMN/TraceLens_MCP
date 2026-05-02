#!/usr/bin/env bun
/**
 * TraceLens MCP - Verification Script
 * Checks that all components are properly built and configured
 */

import * as fs from 'fs';
import * as path from 'path';

const WORKSPACE = process.cwd();

function check(message: string, condition: boolean): void {
  const icon = condition ? '✓' : '✗';
  console.log(`${icon} ${message}`);
  if (!condition) throw new Error(`Check failed: ${message}`);
}

function fileExists(relativePath: string): boolean {
  return fs.existsSync(path.join(WORKSPACE, relativePath));
}

function dirExists(relativePath: string): boolean {
  const fullPath = path.join(WORKSPACE, relativePath);
  return fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();
}

function hasContent(relativePath: string): boolean {
  const fullPath = path.join(WORKSPACE, relativePath);
  if (!fs.existsSync(fullPath)) return false;
  const stat = fs.statSync(fullPath);
  if (stat.isDirectory()) return stat.size > 0;
  return stat.size > 0;
}

console.log('TraceLens MCP - Verification\n');
console.log('Checking project structure...\n');

// Core directory structure
check('src/ directory exists', dirExists('src'));
check('src/models/ exists', dirExists('src/models'));
check('src/services/ exists', dirExists('src/services'));
check('src/tools/ exists', dirExists('src/tools'));
check('ui/ directory exists', dirExists('ui'));
check('ui/src/ exists', dirExists('ui/src'));
check('ui/src/components/ exists', dirExists('ui/src/components'));
check('ui/public/ exists', dirExists('ui/public'));
check('data/ exists', dirExists('data'));

// Source files
console.log('');
check('src/index.ts exists', fileExists('src/index.ts'));
check('src/models/Snapshot.ts exists', fileExists('src/models/Snapshot.ts'));
check('src/models/Diff.ts exists', fileExists('src/models/Diff.ts'));
check('src/services/fileStore.ts exists', fileExists('src/services/fileStore.ts'));
check('src/services/diffEngine.ts exists', fileExists('src/services/diffEngine.ts'));
check('src/services/webClient.ts exists', fileExists('src/services/webClient.ts'));
check('src/services/prefabClient.ts exists', fileExists('src/services/prefabClient.ts'));

// Tool handlers
console.log('');
check('src/tools/searchWeb.ts exists', fileExists('src/tools/searchWeb.ts'));
check('src/tools/fetchPage.ts exists', fileExists('src/tools/fetchPage.ts'));
check('src/tools/snapshotCreate.ts exists', fileExists('src/tools/snapshotCreate.ts'));
check('src/tools/snapshotList.ts exists', fileExists('src/tools/snapshotList.ts'));
check('src/tools/snapshotCompare.ts exists', fileExists('src/tools/snapshotCompare.ts'));
check('src/tools/snapshotDelete.ts exists', fileExists('src/tools/snapshotDelete.ts'));
check('src/tools/uiRender.ts exists', fileExists('src/tools/uiRender.ts'));

// UI Components
console.log('');
check('ui/src/App.tsx exists', fileExists('ui/src/App.tsx'));
check('ui/src/main.tsx exists', fileExists('ui/src/main.tsx'));
check('ui/src/components/SummaryCards.tsx exists', fileExists('ui/src/components/SummaryCards.tsx'));
check('ui/src/components/Timeline.tsx exists', fileExists('ui/src/components/Timeline.tsx'));
check('ui/src/components/DiffViewer.tsx exists', fileExists('ui/src/components/DiffViewer.tsx'));
check('ui/src/components/ActionPanel.tsx exists', fileExists('ui/src/components/ActionPanel.tsx'));

// Configuration files
console.log('');
check('package.json exists', fileExists('package.json'));
check('tsconfig.server.json exists', fileExists('tsconfig.server.json'));
check('tsconfig.ui.json exists', fileExists('tsconfig.ui.json'));
check('prefab.config.json exists', fileExists('prefab.config.json'));
check('README.md exists', fileExists('README.md'));

// Build artifacts
console.log('');
check('dist/ built', dirExists('dist'));
check('dist/index.js exists and has content', fileExists('dist/index.js') && hasContent('dist/index.js'));
check('ui/dist/ built', dirExists('ui/dist'));
check('ui/dist/index.html exists', fileExists('ui/dist/index.html'));

// Runtime data
console.log('');
check('Demo snapshots exist', dirExists('data/snapshots/demo-rust-lang'));
check('Dashboard JSON generated', fileExists('ui/public/dashboard.json'));

// Final summary
console.log('\n' + '='.repeat(50));
console.log('✓ All checks passed!');
console.log('='.repeat(50));
console.log('\nNext steps:');
console.log('  1. bun run build    - Rebuild everything');
console.log('  2. bun run demo     - Run demo workflow');
console.log('  3. bun run dev:ui   - Start dashboard');
console.log('  4. bun run start    - Start MCP server');
console.log('');
