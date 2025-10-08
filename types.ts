
export interface VaultMeta {
  vault_id: string;
  name: string;
  version: number;
  created: string;
}

export interface Vault {
  id: string; // This is the vault_id
  name: string;
  handle: FileSystemDirectoryHandle;
  status: 'linked' | 'unlinked' | 'missing';
}

export interface FileSystemItem {
  name: string;
  kind: 'file' | 'directory';
  handle: FileSystemHandle;
  size?: number;
  lastModified?: number;
  path: string;
}

export interface ContextMenuState {
  x: number;
  y: number;
  visible: boolean;
  item: FileSystemItem | null;
}

export enum ViewMode {
  Grid = 'grid',
  List = 'list',
}
