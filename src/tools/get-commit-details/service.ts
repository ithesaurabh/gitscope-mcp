import { getCommitDetails, getCommitFiles, getCommitStats } from '../../services/git.js';

export async function getCommitDetailsService(cwd: string, commitHash: string) {
  const [details, stats, files] = await Promise.all([
    getCommitDetails(commitHash, cwd),
    getCommitStats(commitHash, cwd),
    getCommitFiles(commitHash, cwd),
  ]);

  return { ...details, stats, files };
}
