# ADR 0002: Files as Canonical Storage, SQLite as Derived Index

## Status

Accepted

## Context

Runner needs to store tasks, notes, projects, and other productivity data. Options range from a database-first approach (SQLite or IndexedDB as primary storage) to a file-first approach (Markdown/JSON files on disk with an optional index).

## Decision

Plain Markdown and JSON files on the filesystem are the canonical source of truth. SQLite serves as a derived read cache that can be fully rebuilt from files at any time.

- **Notes and documents**: Markdown files with YAML frontmatter
- **Tasks**: JSON files (one per task) validated against Zod schemas
- **Project metadata**: JSON files
- **SQLite index**: Located at `.runner/index.db`, gitignored, rebuilt on startup

## Rationale

- **AI compatibility**: Claude Code reads and writes files natively. No adapter layer needed — the agent operates directly on the canonical data.
- **Human readable**: Users can inspect, edit, and version their data with any text editor or tool
- **Git-friendly**: Text files diff cleanly, enabling meaningful commit history and conflict resolution
- **Portability**: No vendor lock-in. Data works with Obsidian, VS Code, grep, or any file-based tool
- **Proven pattern**: Obsidian (millions of users) validates that Markdown vaults scale to thousands of files. VS Code uses the same file-canonical + SQLite-index pattern for workspace search.
- **Resilience**: If the SQLite index corrupts, rebuild it from files. The index is disposable.

## Consequences

- Queries require SQLite index to be up-to-date (file watcher must be reliable)
- Complex relational queries are limited compared to a database-first approach
- One file per task prevents merge conflicts but increases filesystem operations
- Logseq's experience shows that structured data in Markdown can cause consistency issues — hence we use JSON for inherently structured entities (tasks) and reserve Markdown for freeform content (notes)
