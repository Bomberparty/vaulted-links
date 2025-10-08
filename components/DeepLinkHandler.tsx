import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import * as link from '../lib/link';
import * as fs from '../lib/fs';
import * as db from '../lib/db';
import { LoadingIcon } from './Icons';
import { Vault } from '../types';

const DeepLinkHandler: React.FC = () => {
    const { vaultId, encodedPath } = useParams<{ vaultId: string; encodedPath: string }>();
    const { vaults, selectVault, setCurrentPath, setHighlightedItem } = useAppContext();
    const navigate = useNavigate();

    useEffect(() => {
        const handleLink = async () => {
            if (!vaultId || !encodedPath) {
                navigate('/');
                return;
            }

            let vault: Vault | undefined | null = vaults.find(v => v.id === vaultId);
            if (!vault) {
                const storedVaultData = await db.getVault(vaultId);
                if (storedVaultData) {
                    vault = storedVaultData;
                } else {
                    alert(`Vault with ID "${vaultId}" not found. Please add the vault first.`);
                    navigate('/');
                    return;
                }
            }
            
            const hasPermission = await fs.verifyPermission(vault.handle, true);
            if (!hasPermission) {
                alert(`Permission denied for vault "${vault.name}". Please grant permission to access it.`);
                selectVault(vault); 
                navigate('/');
                return;
            }

            selectVault(vault);

            try {
                const decodedPath = await link.decodePathWithVaultId(vaultId, encodedPath);
                
                const handle = await fs.resolvePath(vault.handle, decodedPath);

                if (handle.kind === 'file') {
                    const lastSlashIdx = decodedPath.lastIndexOf('/');
                    const dirPath = lastSlashIdx !== -1 ? '/' + decodedPath.substring(0, lastSlashIdx) : '/';
                    const fileName = lastSlashIdx !== -1 ? decodedPath.substring(lastSlashIdx + 1) : decodedPath;
                    
                    setCurrentPath(dirPath);
                    setHighlightedItem(fileName);
                } else {
                    setCurrentPath(decodedPath.startsWith('/') ? decodedPath : `/${decodedPath}`);
                    setHighlightedItem(null);
                }
            } catch (e) {
                console.error('Failed to handle deep link:', e);
                alert('Could not open link. The file or folder may no longer exist.');
            } finally {
                navigate('/');
            }
        };

        handleLink();
    }, [vaultId, encodedPath, vaults, selectVault, setCurrentPath, navigate, setHighlightedItem]);

    return (
        <div className="flex flex-col items-center justify-center h-full text-center bg-white dark:bg-slate-800 rounded-lg shadow-lg">
            <LoadingIcon />
            <p className="mt-4 text-lg">Processing link...</p>
        </div>
    );
};

export default DeepLinkHandler;
