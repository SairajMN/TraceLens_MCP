#!/usr/bin/env bun
/**
 * TraceLens Quick Start
 * Runs the demo workflow and starts the UI server
 */

import { spawn } from 'child_process';
import * as path from 'path';

async function main() {
  console.log('🚀 TraceLens Quick Start\n');

  // Step 1: Run demo
  console.log('Step 1: Running demo workflow...');
  const demo = spawn('bun', ['run', 'demo.ts'], {
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  await new Promise((resolve, reject) => {
    demo.on('close', (code) => {
      if (code === 0) resolve(null);
      else reject(new Error(`Demo exited with code ${code}`));
    });
    demo.on('error', reject);
  });

  console.log('\n✓ Demo complete!\n');

  // Step 2: Start UI server
  console.log('Step 2: Starting UI dashboard server...');
  console.log('   Dashboard will be available at: http://localhost:5173');
  console.log('   Press Ctrl+C to stop\n');

  const ui = spawn('bun', ['run', 'dev:ui'], {
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  process.on('SIGINT', () => {
    console.log('\n✓ Shutting down UI server...');
    ui.kill('SIGINT');
    process.exit(0);
  });

  await new Promise(() => {}); // Keep running
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
