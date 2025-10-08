
import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import { ViewMode } from '../types';
import Breadcrumb from './Breadcrumb';
import FileGrid from './FileGrid';
import FileList from './FileList';
import { GridIcon, ListIcon, LoadingIcon } from './Icons';
import ContextMenu from './ContextMenu';
import useContextMenu from '../hooks/useContextMenu';

const FileManager: React.FC = () => {
  const { pathContent, loading, error, viewMode, setViewMode } = useAppContext();
  const { contextMenu, handleContextMenu, closeContextMenu } = useContextMenu();

  return (
    <div className="h-full w-full flex flex-col bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4" onClick={closeContextMenu}>
      <header className="flex items-center justify-between mb-4 flex-shrink-0">
        <Breadcrumb />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(ViewMode.List)}
            className={`p-2 rounded-lg ${viewMode === ViewMode.List ? 'bg-primary-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            <ListIcon />
          </button>
          <button
            onClick={() => setViewMode(ViewMode.Grid)}
            className={`p-2 rounded-lg ${viewMode === ViewMode.Grid ? 'bg-primary-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}
          >
            <GridIcon />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto" onContextMenu={handleContextMenu}>
        {loading && (
          <div className="flex items-center justify-center h-full">
            <LoadingIcon />
            <span className="ml-2 text-lg">Loading...</span>
          </div>
        )}
        {error && (
          <div className="flex items-center justify-center h-full text-red-500">
            <p>{error}</p>
          </div>
        )}
        {!loading && !error && pathContent.length === 0 && (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>This folder is empty.</p>
          </div>
        )}
        {!loading && !error && pathContent.length > 0 && (
          viewMode === ViewMode.Grid ? (
            <FileGrid items={pathContent} onContextMenu={handleContextMenu} />
          ) : (
            <FileList items={pathContent} onContextMenu={handleContextMenu} />
          )
        )}
      </div>
      <ContextMenu {...contextMenu} />
    </div>
  );
};

export default FileManager;
