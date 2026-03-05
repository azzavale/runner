import git from 'isomorphic-git';
import fs from 'fs';

/**
 * Manages git operations for the workspace using isomorphic-git.
 * Provides auto-commit on agent actions and commit history for undo.
 */
export class GitService {
  constructor(private rootDir: string) {}

  /**
   * Initialize a git repo in the workspace if one doesn't exist.
   */
  async init(): Promise<void> {
    try {
      await git.findRoot({ fs, filepath: this.rootDir });
    } catch {
      await git.init({ fs, dir: this.rootDir, defaultBranch: 'main' });
    }
  }

  /**
   * Auto-commit all changed files with a descriptive message.
   * Called after agent actions that modify workspace files.
   */
  async autoCommit(message: string): Promise<string | null> {
    // Stage all changes
    const status = await git.statusMatrix({ fs, dir: this.rootDir });
    let hasChanges = false;

    for (const [filepath, headStatus, workdirStatus, stageStatus] of status) {
      if (headStatus !== workdirStatus || workdirStatus !== stageStatus) {
        if (workdirStatus === 0) {
          await git.remove({ fs, dir: this.rootDir, filepath });
        } else {
          await git.add({ fs, dir: this.rootDir, filepath });
        }
        hasChanges = true;
      }
    }

    if (!hasChanges) return null;

    const sha = await git.commit({
      fs,
      dir: this.rootDir,
      message: `runner: ${message}`,
      author: {
        name: 'Runner',
        email: 'runner@local',
      },
    });

    return sha;
  }

  /**
   * Get recent commit history for the undo/timeline feature.
   */
  async getLog(depth: number = 20): Promise<
    Array<{
      sha: string;
      message: string;
      timestamp: number;
    }>
  > {
    const commits = await git.log({ fs, dir: this.rootDir, depth });
    return commits.map((entry) => ({
      sha: entry.oid,
      message: entry.commit.message,
      timestamp: entry.commit.author.timestamp,
    }));
  }
}
