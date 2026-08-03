import { execute } from "../utils/exec.js";

export async function getCurrentBranch(cwd?: string): Promise<string> {
    return execute("git", ["branch", "--show-current"], cwd);
}

export async function getCommitCount(cwd?: string): Promise<number> {
    const output = await execute("git", ["rev-list", "--count", "HEAD"], cwd);
    return Number(output);
}

export async function getRepositoryRoot(cwd?: string): Promise<string> {
    return execute("git", ["rev-parse", "--show-toplevel"], cwd);
}

export async function getWorkingTreeStatus(cwd?: string): Promise<"clean" | "dirty"> {
    const output = await execute("git", ["status", "--porcelain"], cwd);

    return output.length === 0 ? "clean" : "dirty";
}

export async function getLatestCommit(cwd?: string) {
    const output = await execute(
        "git",
        [
            "log",
            "-1",
            "--pretty=format:%H|%an|%ad|%s",
        ],
        cwd
    );

    const [hash, author, date, message] = output.split("|");

    return {
        hash,
        author,
        date,
        message,
    };
}