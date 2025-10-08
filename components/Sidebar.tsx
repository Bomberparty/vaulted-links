
import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import {
  AddIcon,
  DownloadIcon,
  ImportIcon,
  ExportIcon,
  SunIcon,
  MoonIcon,
  TrashIcon,
  FolderIcon,
} from './Icons';
import * as fs from '../lib/fs';
import { Vault } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const {
    theme,
    toggleTheme,
    vaults,
    addVault,
    removeVault,
    selectedVault,
    selectVault,
  } = useAppContext();

  const handleAddVault = async () => {
    const handle = await fs.pickDirectory();
    if (handle) {
      await addVault(handle);
    }
  };

  const handleCreateMetadata = () => {
    const vaultId = crypto.randomUUID();
    const vaultName = prompt("Enter a name for your new vault:", "My New Vault");
    if (!vaultName) return;

    const metadata = {
      vault_id: vaultId,
      name: vaultName,
      version: 1,
      created: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '.linker.metadata.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert('Metadata file downloaded. Please place it in the root of your vault directory, then use "Add Vault".');
  };

  const handleSelectVault = (vault: Vault) => {
    selectVault(vault);
    if (window.innerWidth < 768) {
        setIsOpen(false);
    }
  }

  const getStatusColor = (status: Vault['status']) => {
    switch (status) {
      case 'linked':
        return 'text-green-400';
      case 'unlinked':
        return 'text-yellow-400';
      case 'missing':
        return 'text-red-400';
    }
  };

  return (
    <aside className={`fixed top-0 left-0 h-full z-10 bg-slate-200 dark:bg-slate-800 shadow-lg flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 w-72`}>
      <header className="p-4 border-b border-slate-300 dark:border-slate-700 flex-shrink-0">
        <h1 className="text-xl font-bold text-primary-500">Vaulted Links</h1>
      </header>
      
      <nav className="flex-1 p-2 overflow-y-auto">
        <h2 className="px-2 py-1 text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Vaults</h2>
        <ul>
          {vaults.map((vault) => (
            <li key={vault.id} className="my-1">
              <div
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors group ${
                  selectedVault?.id === vault.id
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
                onClick={() => handleSelectVault(vault)}
              >
                <div className="flex items-center min-w-0">
                  <FolderIcon className="w-5 h-5 mr-3 flex-shrink-0"/>
                  <span className="truncate font-medium">{vault.name}</span>
                  <span title={`Status: ${vault.status}`} className={`ml-2 w-3 h-3 rounded-full ${getStatusColor(vault.status)}`}></span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if(confirm(`Are you sure you want to remove the vault "${vault.name}"?`)) {
                      removeVault(vault.id);
                    }
                  }}
                  className={`ml-2 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity ${selectedVault?.id === vault.id ? 'hover:bg-primary-600' : 'hover:bg-red-500 hover:text-white'}`}
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <footer className="p-2 border-t border-slate-300 dark:border-slate-700 flex-shrink-0">
        <div className="grid grid-cols-2 gap-2">
            <SidebarButton onClick={handleAddVault} icon={<AddIcon />} label="Add Vault" />
            <SidebarButton onClick={handleCreateMetadata} icon={<DownloadIcon />} label="Create Meta" />
            <SidebarButton onClick={() => alert('Import coming soon!')} icon={<ImportIcon />} label="Import" />
            <SidebarButton onClick={() => alert('Export coming soon!')} icon={<ExportIcon />} label="Export" />
        </div>
        <button
            onClick={toggleTheme}
            className="w-full mt-2 flex items-center justify-center p-2 rounded-lg text-sm font-medium bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600 transition-colors"
        >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            <span className="ml-2">Toggle Theme</span>
        </button>
      </footer>
    </aside>
  );
};

const SidebarButton: React.FC<{onClick: () => void; icon: React.ReactNode; label: string}> = ({ onClick, icon, label }) => (
    <button
      onClick={onClick}
      className="flex items-center justify-center p-2 rounded-lg text-sm font-medium bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600 transition-colors"
    >
      {icon}
      <span className="ml-2">{label}</span>
    </button>
);


export default Sidebar;
