import { execute } from '../utils/exec.js';

export async function getCurrentBranch(cwd?: string): Promise<string> {
  return execute('git', ['branch', '--show-current'], cwd);
}

export async function getCommitCount(cwd?: string): Promise<number> {
  const output = await execute('git', ['rev-list', '--count', 'HEAD'], cwd);
  return Number(output);
}

export async function getRepositoryRoot(cwd?: string): Promise<string> {
  return execute('git', ['rev-parse', '--show-toplevel'], cwd);
}

export async function getWorkingTreeStatus(cwd?: string): Promise<'clean' | 'dirty'> {
  const output = await execute('git', ['status', '--porcelain'], cwd);

  return output.length === 0 ? 'clean' : 'dirty';
}

export async function getLatestCommit(cwd?: string) {
  const output = await execute('git', ['log', '-1', '--pretty=format:%H|%an|%ad|%s'], cwd);

  const [hash, author, date, message] = output.split('|');

  return {
    hash,
    author,
    date,
    message,
  };
}

export async function getCommitDetails(commitHash: string, cwd?: string) {
  const output = await execute('git', ['show', '-s', '--format=%H|%an|%ad|%s', commitHash], cwd);

  const [hash, author, date, message] = output.split('|');

  return {
    hash,
    author,
    date,
    message,
  };
}

export async function getCommitFiles(commitHash: string, cwd?: string) {
  const output = await execute(
    'git',
    ['diff-tree', '--no-commit-id', '--name-status', '-r', commitHash],
    cwd,
  );

  if (!output) {
    return [];
  }

  return output.split('\n').map((line) => {
    const [status, file] = line.split('\t');
    return {
      status,
      file,
    };
  });
}

export async function getCommitStats(commitHash: string, cwd?: string) {
  const output = await execute('git', ['show', '--stat', '--format=', commitHash], cwd);

  const summary = output.split('\n').find((line) => line.includes('file'));

  if (!summary) {
    return {
      filesChanged: 0,
      insertions: 0,
      deletions: 0,
    };
  }

  const filesChanged = Number(summary.match(/(\d+) file/)?.[1] ?? 0);

  const insertions = Number(summary.match(/(\d+) insertion/)?.[1] ?? 0);

  const deletions = Number(summary.match(/(\d+) deletion/)?.[1] ?? 0);

  return {
    filesChanged,
    insertions,
    deletions,
  };
}

export async function getBranchCount(cwd?: string): Promise<number> {
  const output = await execute('git', ['branch', '--list'], cwd);

  if (!output) {
    return 0;
  }

  return output.split('\n').length;
}
export async function getCommitDiff(commitHash: string, cwd?: string): Promise<string> {
  return execute('git', ['show', '--format=', '--patch', commitHash], cwd);
}

export async function getParentCommit(commitHash: string, cwd?: string): Promise<string | null> {
  try {
    return await execute('git', ['rev-parse', `${commitHash}^`], cwd);
  } catch {
    return null;
  }
}

export interface FileChurn {
  file: string;
  commits: number;
  insertions: number;
  deletions: number;
  churn: number;
}

export async function getFileChurn(cwd?: string): Promise<FileChurn[]> {
  const output = await execute('git', ['log', '--all', '--numstat', '--format=%H'], cwd);

  if (!output) {
    return [];
  }

  const files = new Map<
    string,
    {
      commits: number;
      insertions: number;
      deletions: number;
    }
  >();

  for (const line of output.split('\n')) {
    const parts = line.split('\t');

    if (parts.length !== 3) {
      continue;
    }

    const [insertionValue, deletionValue, file] = parts;

    if (!file || insertionValue === '-' || deletionValue === '-') {
      continue;
    }

    const insertions = Number(insertionValue);
    const deletions = Number(deletionValue);

    if (Number.isNaN(insertions) || Number.isNaN(deletions)) {
      continue;
    }

    const existing = files.get(file);

    if (existing) {
      existing.commits += 1;
      existing.insertions += insertions;
      existing.deletions += deletions;
    } else {
      files.set(file, {
        commits: 1,
        insertions,
        deletions,
      });
    }
  }

  return Array.from(files.entries())
    .map(([file, data]) => ({
      file,
      ...data,
      churn: data.insertions + data.deletions,
    }))
    .sort((a, b) => b.churn - a.churn);
}
export interface CommitHistoryItem {
  hash: string;
  author: string;
  date: string;
  message: string;
}

export async function getCommitHistory(cwd?: string): Promise<CommitHistoryItem[]> {
  const output = await execute(
    'git',
    ['log', '--all', '--date=iso', '--pretty=format:%H|%an|%ad|%s'],
    cwd,
  );

  if (!output) {
    return [];
  }

  return output.split('\n').map((line) => {
    const [hash, author, date, message] = line.split('|');

    return {
      hash,
      author,
      date,
      message,
    };
  });
}
export interface BlameLine {
  hash: string;
  author: string;
  line: string;
}

export async function getFileBlame(filePath: string, cwd?: string): Promise<BlameLine[]> {
  const output = await execute('git', ['blame', '--line-porcelain', filePath], cwd);

  const lines = output.split('\n');

  const result: BlameLine[] = [];

  let currentHash = '';
  let currentAuthor = '';

  for (const line of lines) {
    if (/^[0-9a-f]{40}/.test(line)) {
      currentHash = line.split(' ')[0];
    }

    if (line.startsWith('author ')) {
      currentAuthor = line.replace('author ', '');
    }

    if (line.startsWith('\t')) {
      result.push({
        hash: currentHash,

        author: currentAuthor,

        line: line.substring(1),
      });
    }
  }

  return result;
}
export interface BlameResult {
  author: string;

  lines: number;
}

export async function getFileOwnership(file: string, cwd?: string): Promise<BlameResult[]> {
  const output = await execute('git', ['blame', '--line-porcelain', file], cwd);

  const owners = new Map<string, number>();

  let currentAuthor = '';

  for (const line of output.split('\n')) {
    if (line.startsWith('author ')) {
      currentAuthor = line.replace('author ', '');
    }

    if (line.startsWith('\t')) {
      owners.set(
        currentAuthor,

        (owners.get(currentAuthor) ?? 0) + 1,
      );
    }
  }

  return Array.from(owners.entries()).map(([author, lines]) => ({
    author,
    lines,
  }));
}
export async function getContributorStats(cwd?: string) {
  const output = await execute('git', ['log', '--all', '--numstat', '--format=%an'], cwd);

  return output;
}
export interface CommitContribution {
  author: string;
  commits: number;
  insertions: number;
  deletions: number;
}

export interface BlameOwnership {
  author: string;
  lines: number;
}

export async function getCommitContributions(cwd?: string): Promise<CommitContribution[]> {
  const output = await execute('git', ['log', '--all', '--numstat', '--format=author:%an'], cwd);

  const contributors = new Map<string, CommitContribution>();

  let currentAuthor = '';

  for (const line of output.split('\n')) {
    if (line.startsWith('author:')) {
      currentAuthor = line.replace('author:', '').trim();

      if (!contributors.has(currentAuthor)) {
        contributors.set(currentAuthor, {
          author: currentAuthor,

          commits: 0,

          insertions: 0,

          deletions: 0,
        });
      }

      contributors.get(currentAuthor)!.commits++;

      continue;
    }

    const parts = line.split('\t');

    if (parts.length !== 3 || !currentAuthor) {
      continue;
    }

    const [insertions, deletions] = parts;

    const contributor = contributors.get(currentAuthor);

    if (!contributor) {
      continue;
    }

    contributor.insertions += Number(insertions) || 0;

    contributor.deletions += Number(deletions) || 0;
  }

  return Array.from(contributors.values()).sort(
    (a, b) => b.insertions + b.deletions - (a.insertions + a.deletions),
  );
}

export async function getFileBlameOwnership(file: string, cwd?: string): Promise<BlameOwnership[]> {
  const output = await execute('git', ['blame', '--line-porcelain', file], cwd);

  const owners = new Map<string, number>();

  let author = '';

  for (const line of output.split('\n')) {
    if (line.startsWith('author ')) {
      author = line.replace('author ', '');
    }

    if (line.startsWith('\t')) {
      owners.set(
        author,

        (owners.get(author) ?? 0) + 1,
      );
    }
  }

  return Array.from(owners.entries()).map(([author, lines]) => ({
    author,
    lines,
  }));
}
export async function getCurrentBranchName(cwd?: string): Promise<string> {
  return execute('git', ['branch', '--show-current'], cwd);
}

export async function getBranchStatus(cwd?: string) {
  const output = await execute('git', ['status', '--short'], cwd);

  return {
    clean: output.length === 0,

    changedFiles: output ? output.split('\n').length : 0,
  };
}

export async function getAheadBehind(cwd?: string) {
  const output = await execute(
    'git',
    ['rev-list', '--left-right', '--count', 'HEAD...@{upstream}'],
    cwd,
  );

  const [ahead, behind] = output.split(/\s+/);

  return {
    ahead: Number(ahead || 0),

    behind: Number(behind || 0),
  };
}

export async function getRecentCommitCount(cwd?: string) {
  const output = await execute('git', ['rev-list', '--count', 'HEAD', '-10'], cwd);

  return Number(output);
}
export async function getMergeConflicts(cwd?: string) {
  const output = await execute('git', ['diff', '--name-only', '--diff-filter=U'], cwd);

  return output ? output.split('\n') : [];
}

export interface DiffFile {
  file: string;
  additions: number;
  deletions: number;
}

export async function getBranchDiff(
  base: string,
  target: string | undefined,
  cwd?: string,
): Promise<DiffFile[]> {
  const compareTarget = target ?? 'HEAD';

  const output = await execute('git', ['diff', '--numstat', `${base}...${compareTarget}`], cwd);

  if (!output) {
    return [];
  }

  return output
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [additions, deletions, file] = line.split('\t');

      return {
        file,

        additions: Number(additions) || 0,

        deletions: Number(deletions) || 0,
      };
    });
}
