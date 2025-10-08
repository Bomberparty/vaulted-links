import React, { useRef, useEffect } from 'react';
import { FileSystemItem } from '../types';
import { FolderIcon, FileIcon } from './Icons';
import { useAppContext } from '../contexts/AppContext';
import * as fs from '../lib/fs';

interface FileItemProps {
  item: FileSystemItem;
  view: 'grid' | 'list';
  onContextMenu: (e: React.MouseEvent, item: FileSystemItem) => void;
}

const FileItem: React.FC<FileItemProps> = ({ item, view, onContextMenu }) => {
  const { setCurrentPath, highlightedItem, setHighlightedItem } = useAppContext();
  const ref = useRef<HTMLDivElement>(null);

  const isHighlighted = item.name === highlightedItem;

  useEffect(() => {
    if (isHighlighted && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = setTimeout(() => {
        setHighlightedItem(null);
      }, 3000); // Highlight for 3 seconds
      return () => clearTimeout(timer);
    }
  }, [isHighlighted, setHighlightedItem]);

  const handleDoubleClick = async () => {
    if (item.kind === 'directory') {
      setCurrentPath(item.path);
    } else {
      await fs.openFile(item.handle as FileSystemFileHandle);
    }
  };

  const formatBytes = (bytes?: number, decimals = 2) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return '-';
    return new Date(timestamp).toLocaleDateString();
  };
  
  const icon = item.kind === 'directory' ? <FolderIcon className="w-8 h-8 text-primary-400" /> : <FileIcon className="w-8 h-8 text-slate-500" />;
  const highlightClass = isHighlighted ? 'ring-2 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-800 ring-primary-500 bg-primary-500/10' : '';

  if (view === 'grid') {
    return (
      <div
        ref={ref}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => onContextMenu(e, item)}
        data-path={item.path}
        className={`flex flex-col items-center p-3 rounded-lg text-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-all group ${highlightClass}`}
      >
        <div className="mb-2">{icon}</div>
        <span className="text-sm break-all w-full">{item.name}</span>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onDoubleClick={handleDoubleClick}
      onContextMenu={(e) => onContextMenu(e, item)}
      data-path={item.path}
      className={`grid grid-cols-12 gap-4 items-center px-4 py-2 rounded-lg cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-all ${highlightClass}`}
    >
      <div className="col-span-6 flex items-center">
        {item.kind === 'directory' ? <FolderIcon className="w-5 h-5 mr-3 text-primary-400 flex-shrink-0" /> : <FileIcon className="w-5 h-5 mr-3 text-slate-500 flex-shrink-0" />}
        <span className="truncate">{item.name}</span>
      </div>
      <div className="col-span-3 text-right text-sm text-slate-500 dark:text-slate-400">{formatBytes(item.size)}</div>
      <div className="col-span-3 text-right text-sm text-slate-500 dark:text-slate-400">{formatDate(item.lastModified)}</div>
    </div>
  );
};

export default FileItem;
