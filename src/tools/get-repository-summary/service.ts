import path from "node:path";

import {
    getCommitCount,
    getCurrentBranch,
    getLatestCommit,
    getRepositoryRoot,
    getWorkingTreeStatus,
} from "../../services/git.js";

export async function getRepositorySummary(cwd?: string) {
    const [
        repositoryRoot,
        currentBranch,
        latestCommit,
        totalCommits,
        workingTree,
    ] = await Promise.all([
        getRepositoryRoot(cwd),
        getCurrentBranch(cwd),
        getLatestCommit(cwd),
        getCommitCount(cwd),
        getWorkingTreeStatus(cwd),
    ]);

    return {
        repositoryName: path.basename(repositoryRoot),
        currentBranch,
        totalCommits,
        workingTree,
        latestCommit,
    };
}