/** Task status values */
export type TaskStatus = 'inbox' | 'todo' | 'in-progress' | 'done' | 'archived';

/** Task priority values */
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

/** A task entity (stored as JSON file) */
export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority?: TaskPriority;
  project?: string;
  tags: string[];
  dueDate?: string;
  created: string;
  modified: string;
  body: string;
}

/** Project metadata (stored as _project.json) */
export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  created: string;
  modified: string;
  tags: string[];
}

/** Note frontmatter (parsed from YAML in Markdown files) */
export interface NoteMeta {
  id: string;
  title: string;
  created: string;
  modified: string;
  tags: string[];
  project?: string;
}

/** A file entry in the workspace */
export interface WorkspaceFile {
  path: string;
  name: string;
  type: 'file' | 'directory';
  extension?: string;
  size?: number;
  modified?: string;
}

/** Filter criteria for querying tasks */
export interface TaskFilter {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  project?: string;
  tags?: string[];
  dueBefore?: string;
  dueAfter?: string;
  search?: string;
}

/** Result from a workspace search */
export interface SearchResult {
  filePath: string;
  title: string;
  snippet: string;
  score: number;
}
