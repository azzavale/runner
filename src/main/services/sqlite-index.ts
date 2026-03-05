import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import type { Task, TaskFilter, SearchResult } from '@shared/types/workspace';

/**
 * SQLite-based derived index for fast queries over workspace files.
 * This index is fully rebuildable from the canonical Markdown/JSON files.
 */
export class SqliteIndex {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('synchronous = NORMAL');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL,
        priority TEXT,
        project TEXT,
        due_date TEXT,
        created TEXT NOT NULL,
        modified TEXT NOT NULL,
        file_path TEXT NOT NULL UNIQUE,
        file_hash TEXT NOT NULL,
        tags TEXT DEFAULT '[]'
      );

      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        file_path TEXT NOT NULL UNIQUE,
        file_hash TEXT NOT NULL,
        created TEXT NOT NULL,
        modified TEXT NOT NULL,
        project TEXT,
        tags TEXT DEFAULT '[]'
      );

      CREATE TABLE IF NOT EXISTS fts_content (
        file_path TEXT PRIMARY KEY,
        content TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
      CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project);
      CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
      CREATE INDEX IF NOT EXISTS idx_notes_project ON notes(project);
    `);
  }

  upsertTask(filePath: string, task: Task): void {
    const fileHash = this.hashContent(JSON.stringify(task));
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO tasks (id, title, status, priority, project, due_date, created, modified, file_path, file_hash, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      task.id,
      task.title,
      task.status,
      task.priority || null,
      task.project || null,
      task.dueDate || null,
      task.created,
      task.modified,
      filePath,
      fileHash,
      JSON.stringify(task.tags)
    );
  }

  removeByPath(filePath: string): void {
    this.db.prepare('DELETE FROM tasks WHERE file_path = ?').run(filePath);
    this.db.prepare('DELETE FROM notes WHERE file_path = ?').run(filePath);
    this.db.prepare('DELETE FROM fts_content WHERE file_path = ?').run(filePath);
  }

  queryTasks(filter: TaskFilter): Task[] {
    let sql = 'SELECT * FROM tasks WHERE 1=1';
    const params: unknown[] = [];

    if (filter.status?.length) {
      sql += ` AND status IN (${filter.status.map(() => '?').join(',')})`;
      params.push(...filter.status);
    }
    if (filter.priority?.length) {
      sql += ` AND priority IN (${filter.priority.map(() => '?').join(',')})`;
      params.push(...filter.priority);
    }
    if (filter.project) {
      sql += ' AND project = ?';
      params.push(filter.project);
    }
    if (filter.dueBefore) {
      sql += ' AND due_date <= ?';
      params.push(filter.dueBefore);
    }
    if (filter.dueAfter) {
      sql += ' AND due_date >= ?';
      params.push(filter.dueAfter);
    }

    sql += ' ORDER BY modified DESC';

    const rows = this.db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
    return rows.map((row) => ({
      id: row.id as string,
      title: row.title as string,
      status: row.status as Task['status'],
      priority: (row.priority as Task['priority']) || undefined,
      project: (row.project as string) || undefined,
      tags: JSON.parse((row.tags as string) || '[]'),
      dueDate: (row.due_date as string) || undefined,
      created: row.created as string,
      modified: row.modified as string,
      body: '',
    }));
  }

  close(): void {
    this.db.close();
  }

  private hashContent(content: string): string {
    return crypto.createHash('sha256').update(content).digest('hex').slice(0, 16);
  }
}
