import fs from 'node:fs/promises';
import path from 'node:path';
import { execute } from '../utils/exec.js';

export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function hasFile(cwd: string, fileName: string): Promise<boolean> {
  return pathExists(path.join(cwd, fileName));
}

export async function hasDirectory(cwd: string, directoryName: string): Promise<boolean> {
  try {
    const stats = await fs.stat(path.join(cwd, directoryName));
    return stats.isDirectory();
  } catch {
    return false;
  }
}

export async function findLargeFiles(cwd: string, minimumSizeMB = 10) {
  const ignoredDirectories = new Set([
    '.git',
    'node_modules',
    'vendor',
    'dist',
    'build',
    '.next',
    '.nuxt',
    'coverage',
  ]);

  const minimumSizeBytes = minimumSizeMB * 1024 * 1024;

  const results: {
    file: string;
    size: number;
    sizeMB: number;
  }[] = [];

  async function scan(directory: string): Promise<void> {
    const entries = await fs.readdir(directory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
        continue;
      }

      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await scan(fullPath);
        continue;
      }

      const stats = await fs.stat(fullPath);

      if (stats.size >= minimumSizeBytes) {
        const relativePath = path.relative(cwd, fullPath);

        results.push({
          file: relativePath,
          size: stats.size,
          sizeMB: Number((stats.size / (1024 * 1024)).toFixed(2)),
        });
      }
    }
  }

  await scan(cwd);

  return results.sort((a, b) => b.size - a.size);
}

export async function getTrackedFiles(cwd: string): Promise<string[]> {
  const output = await execute('git', ['ls-files'], cwd);

  return output.split('\n').filter(Boolean);
}

export async function getScopedFiles(cwd: string, target: string): Promise<string[]> {
  const files = await getTrackedFiles(cwd);

  const normalized = target.replaceAll('\\', '/');

  return files.filter((file) => file === normalized || file.startsWith(normalized + '/'));
}
