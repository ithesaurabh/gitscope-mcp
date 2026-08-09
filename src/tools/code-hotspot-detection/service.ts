import path from 'node:path';

import { getFileChurn, getRepositoryRoot } from '../../services/git.js';

const MAX_HOTSPOTS = 20;

interface HotspotInput {
  file: string;
  commits: number;
  insertions: number;
  deletions: number;
  churn: number;
}

function calculateScore(file: HotspotInput, maxCommits: number, maxChurn: number): number {
  const commitScore = maxCommits === 0 ? 0 : file.commits / maxCommits;

  const churnScore = maxChurn === 0 ? 0 : file.churn / maxChurn;

  return Math.round(commitScore * 60 + churnScore * 40);
}

function getRiskLevel(score: number): 'high' | 'medium' | 'low' {
  if (score >= 70) {
    return 'high';
  }

  if (score >= 40) {
    return 'medium';
  }

  return 'low';
}

export async function getCodeHotspots(cwd: string) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  const fileChurn = await getFileChurn(repositoryRoot);

  const hotspots = fileChurn.slice(0, MAX_HOTSPOTS);

  if (hotspots.length === 0) {
    return {
      repository: path.basename(repositoryRoot),

      hotspots: [],
    };
  }

  const maxCommits = Math.max(...hotspots.map((file) => file.commits));

  const maxChurn = Math.max(...hotspots.map((file) => file.churn));

  const rankedHotspots = hotspots.map((file) => {
    const score = calculateScore(file, maxCommits, maxChurn);

    return {
      file: file.file,

      score,

      risk: getRiskLevel(score),

      activity: {
        commits: file.commits,

        insertions: file.insertions,

        deletions: file.deletions,

        churn: file.churn,
      },
    };
  });

  return {
    repository: path.basename(repositoryRoot),

    totalFilesAnalyzed: fileChurn.length,

    hotspots: rankedHotspots,
  };
}
