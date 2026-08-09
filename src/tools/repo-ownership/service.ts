import path from 'node:path';
import {
  getRepositoryRoot,
  getCommitContributions,
  getFileBlameOwnership,
} from '../../services/git.js';
import { getScopedFiles } from '../../services/filesystem.js';

const MAX_OWNERS = 5;

export async function getRepositoryOwnership(cwd: string, target?: string) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  if (!target) {
    const contributors = await getCommitContributions(repositoryRoot);

    const totalChanges = contributors.reduce(
      (sum, item) => sum + item.insertions + item.deletions,
      0,
    );

    return {
      repository: path.basename(repositoryRoot),
      scope: { type: 'repository' },

      owners: contributors.slice(0, MAX_OWNERS).map((item) => ({
        author: item.author,
        commits: item.commits,
        changes: item.insertions + item.deletions,
        percentage: totalChanges
          ? Number((((item.insertions + item.deletions) / totalChanges) * 100).toFixed(2))
          : 0,
      })),
    };
  }

  /*
        File / Directory level
    */

  const files = await getScopedFiles(repositoryRoot, target);

  const ownership = new Map<string, number>();

  let totalLines = 0;

  for (const file of files) {
    const owners = await getFileBlameOwnership(file, repositoryRoot);

    for (const owner of owners) {
      totalLines += owner.lines;

      ownership.set(
        owner.author,

        (ownership.get(owner.author) ?? 0) + owner.lines,
      );
    }
  }

  return {
    repository: path.basename(repositoryRoot),

    scope: {
      type: files.length === 1 ? 'file' : 'directory',

      target,
    },

    summary: {
      filesAnalyzed: files.length,

      linesAnalyzed: totalLines,
    },

    owners: Array.from(ownership.entries())
      .map(([author, lines]) => ({
        author,

        linesOwned: lines,

        percentage: Number(((lines / totalLines) * 100).toFixed(2)),
      }))
      .sort((a, b) => b.linesOwned - a.linesOwned)
      .slice(0, MAX_OWNERS),
  };
}
