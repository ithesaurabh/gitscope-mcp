import {
  getCommitDetails,
  getCommitFiles,
  getCommitStats,
  getCommitDiff,
  getParentCommit,
  getCurrentBranch,
} from '../../services/git.js';

const MAX_DIFF_CHARACTERS = 15000;

function createDiffChunk(diff: string, offset = 0) {
  const chunk = diff.slice(offset, offset + MAX_DIFF_CHARACTERS);

  return {
    content: chunk,

    offset,

    charactersReturned: chunk.length,

    hasMore: offset + MAX_DIFF_CHARACTERS < diff.length,

    nextOffset: offset + MAX_DIFF_CHARACTERS,
  };
}

export async function explainCommit(cwd: string, commitHash: string, offset = 0) {
  const [commit, stats, files, diff, parentCommit, branch] = await Promise.all([
    getCommitDetails(commitHash, cwd),

    getCommitStats(commitHash, cwd),

    getCommitFiles(commitHash, cwd),

    getCommitDiff(commitHash, cwd),

    getParentCommit(commitHash, cwd),

    getCurrentBranch(cwd),
  ]);

  const diffChunk = createDiffChunk(diff, offset);

  return {
    commit,

    summary: stats,

    changes: files,

    context: {
      branch,
      parentCommit,
    },

    diff: diffChunk,
  };
}
