import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function execute(
    command: string,
    args: string[],
    cwd?: string
): Promise<string> {
    const { stdout } = await execFileAsync(command, args, {
        cwd,
    });

    return stdout.trim();
}