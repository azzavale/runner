import { create } from 'zustand';
import type { WorkspaceFile } from '@shared/types/workspace';

interface WorkspaceState {
  rootPath: string | null;
  files: WorkspaceFile[];
  selectedFile: string | null;
  isLoading: boolean;
}

interface WorkspaceActions {
  setRootPath: (path: string) => void;
  setFiles: (files: WorkspaceFile[]) => void;
  selectFile: (path: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState & WorkspaceActions>(
  (set) => ({
    rootPath: null,
    files: [],
    selectedFile: null,
    isLoading: false,

    setRootPath: (path) => set({ rootPath: path }),
    setFiles: (files) => set({ files }),
    selectFile: (path) => set({ selectedFile: path }),
    setLoading: (loading) => set({ isLoading: loading }),
  })
);
