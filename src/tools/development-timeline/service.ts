import path from 'node:path';

import { getCommitHistory, getRepositoryRoot } from '../../services/git.js';

interface TimelinePeriod {
  period: string;

  commits: number;

  contributors: string[];

  changes: string[];
}

function getMonth(date: string) {
  return date.substring(0, 7);
}

export async function getDevelopmentTimeline(cwd: string) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  const commits = await getCommitHistory(repositoryRoot);

  const timeline = new Map<string, TimelinePeriod>();

  for (const commit of commits) {
    const period = getMonth(commit.date);

    if (!timeline.has(period)) {
      timeline.set(period, {
        period,

        commits: 0,

        contributors: [],

        changes: [],
      });
    }

    const entry = timeline.get(period)!;

    entry.commits++;

    if (!entry.contributors.includes(commit.author)) {
      entry.contributors.push(commit.author);
    }

    entry.changes.push(commit.message);
  }

  return {
    repository: path.basename(repositoryRoot),

    totalCommits: commits.length,

    timeline: Array.from(timeline.values()),
  };
}
