import path from 'node:path';

import { getRepositoryRoot, getBranchDiff } from '../../services/git.js';

const PAGE_SIZE = 10;

const IGNORE_PATTERNS = [
  'node_modules/',
  'vendor/',
  'dist/',
  'build/',
  'coverage/',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
];

function shouldIgnore(file: string) {
  return IGNORE_PATTERNS.some((pattern) => file.includes(pattern));
}
function calculateImpactScore(file: string, additions: number, deletions: number) {
  let score = 0;

  const changeSize = additions + deletions;

  score += Math.min(changeSize, 100);

  if (file.startsWith('src/')) {
    score += 20;
  }

  if (file.includes('auth') || file.includes('security')) {
    score += 30;
  }

  if (file.endsWith('.ts') || file.endsWith('.js') || file.endsWith('.php')) {
    score += 10;
  }

  return score;
}
export async function getSmartDifferenceSummary(
  cwd: string,
  base: string,
  target?: string,
  offset: number = 0,
) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  const diffFiles = await getBranchDiff(base, target, repositoryRoot);

  const analyzedFiles = diffFiles
    .filter((item) => !shouldIgnore(item.file))
    .map((item) => ({
      ...item,

      impactScore: calculateImpactScore(item.file, item.additions, item.deletions),
    }))
    .sort((a, b) => b.impactScore - a.impactScore);

  const changes = analyzedFiles.slice(offset, offset + PAGE_SIZE);

  const nextOffset = offset + PAGE_SIZE < analyzedFiles.length ? offset + PAGE_SIZE : null;

  return {
    repository: path.basename(repositoryRoot),

    pagination: {
      offset,

      nextOffset,
    },

    summary: {
      filesChanged: analyzedFiles.length,

      totalInsertions: analyzedFiles.reduce((sum, item) => sum + item.additions, 0),

      totalDeletions: analyzedFiles.reduce((sum, item) => sum + item.deletions, 0),
    },

    changes,
  };
}
