
import React from 'react';
import { FileSystemItem } from '../types';
import FileItem from './FileItem';

interface FileGridProps {
  items: FileSystemItem[];
  onContextMenu: (e: React.MouseEvent, item: FileSystemItem) => void;
}

const FileGrid: React.FC<FileGridProps> = ({ items, onContextMenu }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-4 p-2">
      {items.map(item => (
        <FileItem key={item.name} item={item} view="grid" onContextMenu={onContextMenu} />
      ))}
    </div>
  );
};

export default FileGrid;
