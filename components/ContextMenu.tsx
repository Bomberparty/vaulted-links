
import React from 'react';
import { FileSystemItem } from '../types';
import { CopyIcon, OpenIcon } from './Icons';
import * as link from '../lib/link';
import * as fs from '../lib/fs';
import { useAppContext } from '../contexts/AppContext';

interface ContextMenuProps {
  x: number;
  y: number;
  visible: boolean;
  item: FileSystemItem | null;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, visible, item }) => {
  const { selectedVault, setCurrentPath } = useAppContext();

  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const position = () => {
      const { width, height } = menu.getBoundingClientRect();
      menu.style.left = `${Math.max(0, Math.min(x, window.innerWidth - width))}px`;
      menu.style.top = `${Math.max(0, Math.min(y, window.innerHeight - height))}px`;
    };
    position();
    window.addEventListener('resize', position);
    return () => window.removeEventListener('resize', position);
  }, [x, y, visible, item, selectedVault]);

  if (!visible || !item || !selectedVault) return null;

  const handleCopyLink = async () => {
    const relPath = item.path.startsWith('/') ? item.path.substring(1) : item.path;
    const encodedPath = await link.encodePathWithVaultId(selectedVault.id, relPath);
    const fullLink = link.generateLink(selectedVault.id, encodedPath);
    await navigator.clipboard.writeText(fullLink);
    // Maybe show a toast notification here
  };

  const handleOpen = async () => {
    if (item.kind === 'directory') {
      setCurrentPath(item.path);
    } else {
      await fs.openFile(item.handle as FileSystemFileHandle);
    }
  };

  return (
    <div
      ref={menuRef}
      className="fixed w-max max-w-full max-h-screen overflow-auto bg-white dark:bg-slate-800 shadow-xl rounded-lg p-2 z-50 border border-slate-200 dark:border-slate-700"
    >
      <ul>
        <li>
          <button onClick={handleCopyLink} className="w-full flex items-center px-3 py-2 text-sm rounded-md hover:bg-primary-500 hover:text-white">
            <CopyIcon className="w-4 h-4 mr-2" />
            Copy Link
          </button>
        </li>
        <li>
          <button onClick={handleOpen} className="w-full flex items-center px-3 py-2 text-sm rounded-md hover:bg-primary-500 hover:text-white">
            <OpenIcon className="w-4 h-4 mr-2" />
            Open
          </button>
        </li>
      </ul>
    </div>
  );
};

export default ContextMenu;
