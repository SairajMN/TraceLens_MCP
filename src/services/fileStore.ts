import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdir, readFile, writeFile, unlink, readdir } from 'fs/promises';
import { Snapshot, SnapshotSummary } from '../models/Snapshot.js';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DATA_DIR = path.resolve(__dirname, '../../data/snapshots');

export class FileStore {
  private dataDir: string;

  constructor(dataDir?: string) {
    this.dataDir = dataDir || DEFAULT_DATA_DIR;
  }

  async initialize(): Promise<void> {
    try {
      await mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error(`Failed to create data directory ${this.dataDir}:`, error);
      throw error;
    }
  }

  private getKeyDir(key: string): string {
    return path.join(this.dataDir, key);
  }

  private getSnapshotPath(key: string, snapshotId: string): string {
    return path.join(this.getKeyDir(key), `${snapshotId}.json`);
  }

  async createSnapshot(
    key: string,
    data: Omit<Snapshot, 'id' | 'createdAt'>
  ): Promise<Snapshot> {
    const id = uuidv4();
    const createdAt = new Date().toISOString();

    const snapshot: Snapshot = {
      ...data,
      id,
      createdAt,
    };

    const keyDir = this.getKeyDir(key);
    const snapshotPath = this.getSnapshotPath(key, id);

    try {
      await mkdir(keyDir, { recursive: true });
      await writeFile(snapshotPath, JSON.stringify(snapshot, null, 2), 'utf-8');
      return snapshot;
    } catch (error) {
      console.error(`Failed to create snapshot ${id} for key ${key}:`, error);
      throw new Error(`Failed to create snapshot: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async listSnapshots(key: string): Promise<Snapshot[]> {
    const keyDir = this.getKeyDir(key);

    try {
      await mkdir(keyDir, { recursive: true });
      const files = await readdir(keyDir);
      const snapshotFiles = files.filter(f => f.endsWith('.json'));

      const snapshots = await Promise.all(
        snapshotFiles.map(async (file) => {
          const filePath = path.join(keyDir, file);
          const content = await readFile(filePath, 'utf-8');
          return JSON.parse(content) as Snapshot;
        })
      );

      return snapshots.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error(`Failed to list snapshots for key ${key}:`, error);
      return [];
    }
  }

  async getSnapshot(key: string, snapshotId: string): Promise<Snapshot | null> {
    const snapshotPath = this.getSnapshotPath(key, snapshotId);

    try {
      const content = await readFile(snapshotPath, 'utf-8');
      return JSON.parse(content) as Snapshot;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return null;
      }
      console.error(`Failed to read snapshot ${snapshotId}:`, error);
      throw new Error(`Failed to read snapshot: ${error.message}`);
    }
  }

  async deleteSnapshot(key: string, snapshotId: string): Promise<boolean> {
    const snapshotPath = this.getSnapshotPath(key, snapshotId);

    try {
      await unlink(snapshotPath);
      return true;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return false;
      }
      console.error(`Failed to delete snapshot ${snapshotId}:`, error);
      throw new Error(`Failed to delete snapshot: ${error.message}`);
    }
  }

  async getSnapshotStats(key: string): Promise<SnapshotSummary> {
    const snapshots = await this.listSnapshots(key);

    return {
      key,
      count: snapshots.length,
      latestSnapshotId: snapshots.length > 0 ? snapshots[0].id : null,
      latestFetchedAt: snapshots.length > 0 ? snapshots[0].fetchedAt : null,
    };
  }

  async getAllKeys(): Promise<string[]> {
    try {
      await mkdir(this.dataDir, { recursive: true });
      const entries = await readdir(this.dataDir, { withFileTypes: true });
      return entries.filter(entry => entry.isDirectory()).map(entry => entry.name);
    } catch (error) {
      console.error('Failed to get all keys:', error);
      return [];
    }
  }

  async healthCheck(): Promise<{ status: string; dataDir: string; snapshotCount: number }> {
    try {
      await mkdir(this.dataDir, { recursive: true });
      const keys = await this.getAllKeys();
      let totalSnapshots = 0;
      for (const key of keys) {
        const snapshots = await this.listSnapshots(key);
        totalSnapshots += snapshots.length;
      }
      return {
        status: 'healthy',
        dataDir: this.dataDir,
        snapshotCount: totalSnapshots,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        dataDir: this.dataDir,
        snapshotCount: 0,
      };
    }
  }
}

export const fileStore = new FileStore();
