import fs from 'fs/promises';
import path from 'path';
import { DEFAULT_WORKSPACE_ROOT, PARA_DIRS, RUNNER_DIR, CLAUDE_DIR, COMMANDS_DIR, CLAUDE_MD } from '@shared/constants';

/**
 * Manages the workspace directory structure.
 * Creates the PARA directory layout on first run and provides
 * high-level workspace operations.
 */
export class WorkspaceService {
  constructor(private rootPath: string = DEFAULT_WORKSPACE_ROOT) {}

  /**
   * Initialize workspace structure if it doesn't exist.
   * Creates PARA directories, .runner config, and .claude commands.
   */
  async initialize(): Promise<void> {
    // Create PARA directories
    for (const dir of Object.values(PARA_DIRS)) {
      await fs.mkdir(path.join(this.rootPath, dir), { recursive: true });
    }

    // Create .runner directory for app config and index
    await fs.mkdir(path.join(this.rootPath, RUNNER_DIR), { recursive: true });
    await fs.mkdir(path.join(this.rootPath, RUNNER_DIR, 'schemas'), {
      recursive: true,
    });

    // Create .claude/commands directory for custom slash commands
    await fs.mkdir(
      path.join(this.rootPath, CLAUDE_DIR, COMMANDS_DIR),
      { recursive: true }
    );

    // Create CLAUDE.md if it doesn't exist
    const claudeMdPath = path.join(this.rootPath, CLAUDE_MD);
    try {
      await fs.access(claudeMdPath);
    } catch {
      await fs.writeFile(claudeMdPath, this.getDefaultClaudeMd());
    }

    // Create .runner/config.json if it doesn't exist
    const configPath = path.join(this.rootPath, RUNNER_DIR, 'config.json');
    try {
      await fs.access(configPath);
    } catch {
      await fs.writeFile(
        configPath,
        JSON.stringify(
          {
            version: '0.1.0',
            defaultMode: 'plan',
            workspace: { root: this.rootPath },
          },
          null,
          2
        )
      );
    }
  }

  private getDefaultClaudeMd(): string {
    return `# Runner Workspace

This workspace is managed by Runner, an AI-native productivity app.

## Structure

- **Projects/**: Active projects with deadlines
- **Areas/**: Ongoing responsibilities (no deadline)
- **Resources/**: Reference material and templates
- **Archive/**: Completed or inactive items

## Conventions

- Tasks are stored as JSON files in \`<project>/tasks/\` directories
- Notes are Markdown files with YAML frontmatter
- One task per file for clean git diffs
- Use ISO 8601 dates (YYYY-MM-DDTHH:mm:ssZ)

## Task Schema

Tasks have: id (UUID), title, status (inbox/todo/in-progress/done/archived),
priority (urgent/high/medium/low), project, tags, dueDate, created, modified, body.
`;
  }
}
