import path from 'node:path';

import {
  getBranchCount,
  getCommitCount,
  getCurrentBranch,
  getLatestCommit,
  getRepositoryRoot,
  getWorkingTreeStatus,
} from '../../services/git.js';

import { findLargeFiles, hasDirectory, hasFile } from '../../services/filesystem.js';

import { detectTechnology } from '../../services/technology.js';

export async function getRepositoryHealth(cwd: string) {
  const repositoryRoot = await getRepositoryRoot(cwd);

  const [
    currentBranch,
    totalCommits,
    workingTree,
    latestCommit,
    branchCount,

    hasReadme,
    hasGitIgnore,
    hasTests,
    hasPackageJson,

    technology,
    largeFiles,
  ] = await Promise.all([
    getCurrentBranch(repositoryRoot),
    getCommitCount(repositoryRoot),
    getWorkingTreeStatus(repositoryRoot),
    getLatestCommit(repositoryRoot),
    getBranchCount(repositoryRoot),

    hasFile(repositoryRoot, 'README.md'),
    hasFile(repositoryRoot, '.gitignore'),
    hasDirectory(repositoryRoot, 'tests'),
    hasFile(repositoryRoot, 'package.json'),

    detectTechnology(repositoryRoot),

    findLargeFiles(repositoryRoot),
  ]);

  const score = calculateHealthScore({
    workingTree,
    totalCommits,
    branchCount,
    hasReadme,
    hasGitIgnore,
    hasTests,
    hasPackageJson,
    largeFiles,
  });

  const warnings = generateWarnings({
    workingTree,
    totalCommits,
    hasReadme,
    hasGitIgnore,
    hasTests,
    largeFiles,
  });

  return {
    repository: path.basename(repositoryRoot),

    score,

    health: getHealthLabel(score),

    technology,

    git: {
      branch: currentBranch,
      workingTree,
      totalCommits,
      totalBranches: branchCount,
      latestCommit,
    },

    structure: {
      hasReadme,
      hasGitIgnore,
      hasTests,
      hasPackageJson,
      largeFiles,
    },

    warnings,
  };
}

function calculateHealthScore({
  workingTree,
  totalCommits,
  branchCount,
  hasReadme,
  hasGitIgnore,
  hasTests,
  hasPackageJson,
  largeFiles,
}: {
  workingTree: 'clean' | 'dirty';
  totalCommits: number;
  branchCount: number;
  hasReadme: boolean;
  hasGitIgnore: boolean;
  hasTests: boolean;
  hasPackageJson: boolean;
  largeFiles: {
    file: string;
    size: number;
    sizeMB: number;
  }[];
}) {
  let score = 0;

  if (hasReadme) {
    score += 10;
  }

  if (hasGitIgnore) {
    score += 10;
  }

  if (hasTests) {
    score += 15;
  }

  if (hasPackageJson) {
    score += 10;
  }

  if (workingTree === 'clean') {
    score += 20;
  }

  if (totalCommits >= 20) {
    score += 15;
  } else if (totalCommits >= 5) {
    score += 8;
  }

  if (branchCount > 1) {
    score += 10;
  }

  if (largeFiles.length === 0) {
    score += 10;
  }

  return Math.min(score, 100);
}

function getHealthLabel(score: number) {
  if (score >= 85) {
    return 'excellent';
  }

  if (score >= 70) {
    return 'good';
  }

  if (score >= 50) {
    return 'needs_attention';
  }

  return 'poor';
}

function generateWarnings({
  workingTree,
  totalCommits,
  hasReadme,
  hasGitIgnore,
  hasTests,
  largeFiles,
}: {
  workingTree: 'clean' | 'dirty';
  totalCommits: number;
  hasReadme: boolean;
  hasGitIgnore: boolean;
  hasTests: boolean;
  largeFiles: {
    file: string;
    size: number;
    sizeMB: number;
  }[];
}) {
  const warnings: string[] = [];

  if (workingTree === 'dirty') {
    warnings.push('Working tree contains uncommitted changes');
  }

  if (!hasReadme) {
    warnings.push('No README.md file found');
  }

  if (!hasGitIgnore) {
    warnings.push('No .gitignore file found');
  }

  if (!hasTests) {
    warnings.push('No tests directory found');
  }

  if (totalCommits < 5) {
    warnings.push('Repository has very little commit history');
  }

  if (largeFiles.length > 0) {
    warnings.push(`${largeFiles.length} large file(s) detected`);
  }

  return warnings;
}
