
import React from 'react';
import * as fs from '../lib/fs';
import { useAppContext } from '../contexts/AppContext';
import { AddIcon, DownloadIcon, ImportIcon } from './Icons';

const WelcomeScreen: React.FC = () => {
  const { addVault } = useAppContext();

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

  return (
    <div className="flex flex-col items-center justify-center h-full text-center bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
      <h1 className="text-4xl font-bold text-primary-500 mb-4">Welcome to Vaulted Links</h1>
      <p className="max-w-2xl text-lg text-slate-600 dark:text-slate-300 mb-8">
        Securely browse local folders and create stable, shareable links to your files. Get started by adding your first vault.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ActionButton
          icon={<DownloadIcon />}
          title="1. Create Vault Metadata"
          description="Generate a metadata file. You'll need to place this file in the root of the folder you want to use as a vault."
          onClick={handleCreateMetadata}
        />
        <ActionButton
          icon={<AddIcon />}
          title="2. Choose Vault Folder"
          description="Select a folder that already contains the .linker.metadata.json file to add it as a vault."
          onClick={handleAddVault}
        />
        <ActionButton
          icon={<ImportIcon />}
          title="Import Data"
          description="Import a previously exported user data file to quickly set up your vaults on a new device."
          onClick={() => alert("Import coming soon!")}
        />
      </div>
       {!('showDirectoryPicker' in window) && (
        <div className="mt-8 p-4 bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-200">
            <p className="font-bold">Browser Not Supported</p>
            <p>Your browser doesn't fully support the File System Access API. For the best experience, please use Google Chrome or Microsoft Edge.</p>
        </div>
       )}
    </div>
  );
};

interface ActionButtonProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon, title, description, onClick}) => (
    <button 
        onClick={onClick}
        className="flex flex-col items-center p-6 bg-slate-100 dark:bg-slate-700 rounded-lg shadow-md hover:shadow-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all transform hover:-translate-y-1"
    >
        <div className="text-primary-500 mb-4">{icon}</div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </button>
);


export default WelcomeScreen;
