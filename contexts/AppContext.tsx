import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Vault, FileSystemItem, ViewMode } from '../types';
import * as db from '../lib/db';
import * as fs from '../lib/fs';

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  vaults: Vault[];
  addVault: (handle: FileSystemDirectoryHandle) => Promise<Vault | null>;
  removeVault: (vaultId: string) => Promise<void>;
  selectedVault: Vault | null;
  selectVault: (vault: Vault | null) => void;
  currentPath: string;
  setCurrentPath: (path: string) => void;
  pathContent: FileSystemItem[];
  loading: boolean;
  error: string | null;
  refreshPathContent: () => Promise<void>;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  highlightedItem: string | null;
  setHighlightedItem: (item: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [selectedVault, setSelectedVault] = useState<Vault | null>(null);
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [pathContent, setPathContent] = useState<FileSystemItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return (localStorage.getItem('viewMode') as ViewMode) || ViewMode.Grid;
  });
  const [highlightedItem, setHighlightedItem] = useState<string | null>(null);


  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (storedTheme) {
      setTheme(storedTheme);
    } else {
      setTheme('dark');
    }
    loadVaults();
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };
  
  const setViewModeWithSave = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem('viewMode', mode);
  };

  const loadVaults = async () => {
    setLoading(true);
    try {
      const storedVaults = await db.getAllVaults();
      const verifiedVaults: Vault[] = [];
      for (const v of storedVaults) {
        const hasPermission = await fs.verifyPermission(v.handle);
        verifiedVaults.push({ ...v, status: hasPermission ? 'linked' : 'unlinked' });
      }
      setVaults(verifiedVaults);
    } catch (e) {
      setError('Failed to load vaults from database.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addVault = async (handle: FileSystemDirectoryHandle) => {
    setError(null);
    try {
      const meta = await fs.readVaultMeta(handle);
      if (!meta) {
        setError("Vault metadata file (.linker.metadata.json) not found in the selected directory.");
        return null;
      }
      if (vaults.some(v => v.id === meta.vault_id)) {
        setError(`Vault "${meta.name}" is already registered.`);
        return null;
      }

      const newVault: Vault = {
        id: meta.vault_id,
        name: meta.name,
        handle,
        status: 'linked',
      };
      await db.saveVault(newVault);
      setVaults(prev => [...prev, newVault]);
      return newVault;
    } catch (e) {
      setError('Failed to add vault.');
      console.error(e);
      return null;
    }
  };

  const removeVault = async (vaultId: string) => {
    setError(null);
    try {
      await db.deleteVault(vaultId);
      setVaults(prev => prev.filter(v => v.id !== vaultId));
      if (selectedVault?.id === vaultId) {
        setSelectedVault(null);
        setCurrentPath('/');
        setPathContent([]);
      }
    } catch (e) {
      setError('Failed to remove vault.');
      console.error(e);
    }
  };

  const selectVault = (vault: Vault | null) => {
    setSelectedVault(vault);
    setCurrentPath('/');
    setPathContent([]);
  };

  const directoryRequest = useRef(0);
  const refreshPathContent = useCallback(async () => {
    if (!selectedVault) return;
    const request = ++directoryRequest.current;
    setLoading(true);
    setError(null);
    try {
      const permissionGranted = await fs.verifyPermission(selectedVault.handle, true);
      if (request !== directoryRequest.current) return;
      if (!permissionGranted) {
        setPathContent([]);
        setError("Permission to access vault directory was denied.");
        setVaults(vaults => vaults.map(v => v.id === selectedVault.id ? {...v, status: 'unlinked'} : v));
        return;
      } else {
        setVaults(vaults => vaults.map(v => v.id === selectedVault.id ? {...v, status: 'linked'} : v));
      }

      const content = await fs.listDirectoryContents(selectedVault.handle, currentPath);
      if (request === directoryRequest.current) setPathContent(content);
    } catch (e: any) {
      if (request !== directoryRequest.current) return;
      if (e.name === 'NotFoundError') {
        setError(`Path not found: ${currentPath}. It may have been moved or deleted.`);
      } else {
        setError(`Failed to list contents for path: ${currentPath}`);
      }
      console.error(e);
      setPathContent([]);
    } finally {
      if (request === directoryRequest.current) setLoading(false);
    }
  }, [selectedVault, currentPath]);

  useEffect(() => {
    if (!selectedVault) {
      // Leave the initial vault-loading spinner to loadVaults.
      if (directoryRequest.current) setLoading(false);
      return;
    }
    refreshPathContent();
    return () => { directoryRequest.current++; };
  }, [refreshPathContent, selectedVault]);


  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      vaults,
      addVault,
      removeVault,
      selectedVault,
      selectVault,
      currentPath,
      setCurrentPath,
      pathContent,
      loading,
      error,
      refreshPathContent,
      viewMode,
      setViewMode: setViewModeWithSave,
      highlightedItem,
      setHighlightedItem,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
