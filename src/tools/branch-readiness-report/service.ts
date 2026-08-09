import path from 'node:path';
import {
  getRepositoryRoot,
  getCurrentBranchName,
  getBranchStatus,
  getAheadBehind,
  getRecentCommitCount,
  getMergeConflicts,
} from '../../services/git.js';

export async function getBranchReadinessReport(cwd: string, branch?: string) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  const currentBranch = branch ?? (await getCurrentBranchName(repositoryRoot));

  const [workingTree, aheadBehind, recentCommits, conflicts] = await Promise.all([
    getBranchStatus(repositoryRoot),

    getAheadBehind(repositoryRoot),

    getRecentCommitCount(repositoryRoot),

    getMergeConflicts(repositoryRoot),
  ]);

  const warnings: string[] = [];

  if (!workingTree.clean) {
    warnings.push('Working tree contains uncommitted changes');
  }

  if (aheadBehind.behind > 0) {
    warnings.push('Branch is behind upstream');
  }

  if (conflicts.length > 0) {
    warnings.push('Branch contains unresolved merge conflicts');
  }

  const ready = warnings.length === 0;

  return {
    repository: path.basename(repositoryRoot),

    branch: {
      name: currentBranch,

      status: ready ? 'ready' : 'needs_attention',
    },

    checks: {
      workingTree,

      aheadBehind,

      unresolvedConflicts: conflicts.length,

      recentCommits,
    },

    warnings,
  };
}
