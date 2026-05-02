import { diffWords } from 'diff';
import { Snapshot } from '../models/Snapshot.js';
import { DiffResult, DiffBlock } from '../models/Diff.js';

type DiffPart = {
  value: string;
  added: boolean;
  removed: boolean;
};

// Convert from diff library types to our DiffPart
function normalizeDiffPart(part: { value: string; added?: boolean; removed?: boolean }): DiffPart {
  return {
    value: part.value,
    added: !!part.added,
    removed: !!part.removed,
  };
}

export class DiffEngine {
  /**
   * Generate a structured diff between two snapshots
   */
  async generateDiff(snapshotA: Snapshot, snapshotB: Snapshot): Promise<DiffResult> {
    const generatedAt = new Date().toISOString();

    // Word-level diff for precision
    const rawDiff = diffWords(snapshotA.content, snapshotB.content);
    const diff = rawDiff.map(normalizeDiffPart);

    const blocks = this.groupIntoBlocks(diff, snapshotA.content, snapshotB.content);
    const summary = this.computeSummary(blocks);

    return {
      snapshotIdA: snapshotA.id,
      snapshotIdB: snapshotB.id,
      generatedAt,
      blocks,
      summary,
    };
  }

  /**
   * Group diff changes into semantic blocks with context
   */
  private groupIntoBlocks(
    diff: DiffPart[],
    contentA: string,
    contentB: string
  ): DiffBlock[] {
    const blocks: DiffBlock[] = [];
    const linesA = contentA.split('\n');
    const linesB = contentB.split('\n');

    // Track line numbers
    let lineNumA = 1;
    let lineNumB = 1;

    // Current block accumulator
    let currentBlock: DiffBlock = {
      type: 'unchanged',
      context: '',
    };

    const flushBlock = () => {
      if (currentBlock) {
        blocks.push({ ...currentBlock });
        currentBlock = {
          type: 'unchanged',
          context: '',
        };
      }
    };

    for (const part of diff) {
      const { value, added, removed } = part;

      if (!added && !removed) {
        // Unchanged text
        const lines = value.split('\n');
        for (let i = 0; i < lines.length; i++) {
          if (i > 0) {
            lineNumA++;
            lineNumB++;
          }
          if (lines[i]) {
            currentBlock.context = (currentBlock.context || '') + lines[i] + '\n';
          }
        }
      } else if (added && !removed) {
        // Added text
        if (currentBlock.type !== 'added' && currentBlock.type !== 'changed') {
          flushBlock();
        }

        const lines = value.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (i === 0 && currentBlock.type !== 'added' && currentBlock.type !== 'changed') {
            currentBlock.type = 'added';
            currentBlock.after = line;
            currentBlock.lineNumberAfter = lineNumB;
          } else {
            blocks.push({
              type: 'added',
              after: line,
              lineNumberAfter: lineNumB,
            });
          }
          if (line) lineNumB++;
        }
      } else if (removed && !added) {
        // Removed text
        if (currentBlock.type !== 'removed' && currentBlock.type !== 'changed') {
          flushBlock();
        }

        const lines = value.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (i === 0 && currentBlock.type !== 'removed' && currentBlock.type !== 'changed') {
            currentBlock.type = 'removed';
            currentBlock.before = line;
            currentBlock.lineNumberBefore = lineNumA;
          } else {
            blocks.push({
              type: 'removed',
              before: line,
              lineNumberBefore: lineNumA,
            });
          }
          if (line) lineNumA++;
        }
      } else {
        // Changed text (both added and removed)
        flushBlock();

        const lines = value.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          blocks.push({
            type: 'changed',
            before: line,
            after: line,
            lineNumberBefore: lineNumA,
            lineNumberAfter: lineNumB,
          });
          if (line) {
            lineNumA++;
            lineNumB++;
          }
        }
      }
    }

    flushBlock();

    // Filter out empty unchanged blocks
    return blocks.filter(block =>
      block.type !== 'unchanged' ||
      (block.context && block.context.trim().length > 0)
    );
  }

  /**
   * Compute summary statistics from diff blocks
   */
  private computeSummary(blocks: DiffBlock[]): DiffResult['summary'] {
    let added = 0;
    let removed = 0;
    let changed = 0;

    for (const block of blocks) {
      switch (block.type) {
        case 'added':
          added++;
          break;
        case 'removed':
          removed++;
          break;
        case 'changed':
          changed++;
          break;
      }
    }

    return {
      added,
      removed,
      changed,
      totalChanges: added + removed + changed,
    };
  }

  /**
   * Generate a compact summary of changes
   */
  async generateChangeSummary(diff: DiffResult): Promise<{
    type: 'unchanged' | 'minor' | 'moderate' | 'major';
    description: string;
  }> {
    const { totalChanges, added, removed, changed } = diff.summary;

    if (totalChanges === 0) {
      return { type: 'unchanged', description: 'No changes detected' };
    }

    const netChange = added - removed;
    const changeRatio = totalChanges / Math.max(1, (added + removed + changed));

    let type: 'minor' | 'moderate' | 'major';
    if (totalChanges <= 5) {
      type = 'minor';
    } else if (totalChanges <= 50) {
      type = 'moderate';
    } else {
      type = 'major';
    }

    const description = `${added} added, ${removed} removed, ${changed} changed (net: ${netChange > 0 ? '+' : ''}${netChange})`;

    return { type, description };
  }
}

export const diffEngine = new DiffEngine();
