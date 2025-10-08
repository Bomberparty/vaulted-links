
import React from 'react';
import { FileSystemItem } from '../types';
import FileItem from './FileItem';

interface FileListProps {
  items: FileSystemItem[];
  onContextMenu: (e: React.MouseEvent, item: FileSystemItem) => void;
}

const FileList: React.FC<FileListProps> = ({ items, onContextMenu }) => {
  return (
    <div className="w-full">
      <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
        <div className="col-span-6">Name</div>
        <div className="col-span-3 text-right">Size</div>
        <div className="col-span-3 text-right">Last Modified</div>
      </div>
      <div>
        {items.map(item => (
          <FileItem key={item.name} item={item} view="list" onContextMenu={onContextMenu} />
        ))}
      </div>
    </div>
  );
};

export default FileList;
