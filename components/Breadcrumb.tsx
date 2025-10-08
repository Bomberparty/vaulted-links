
import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import { HomeIcon, ChevronRightIcon } from './Icons';

const Breadcrumb: React.FC = () => {
  const { currentPath, setCurrentPath, selectedVault } = useAppContext();

  const pathParts = currentPath.split('/').filter(p => p);

  const navigateTo = (index: number) => {
    const newPath = '/' + pathParts.slice(0, index + 1).join('/');
    setCurrentPath(newPath);
  };
  
  const navigateToRoot = () => {
    setCurrentPath('/');
  };

  return (
    <nav className="flex items-center text-sm font-medium" aria-label="Breadcrumb">
      <button onClick={navigateToRoot} className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <HomeIcon />
      </button>
      <span className="mx-1 text-slate-400 dark:text-slate-500">
        <ChevronRightIcon />
      </span>
      <span className="font-bold text-primary-500">{selectedVault?.name}</span>

      {pathParts.map((part, index) => (
        <React.Fragment key={index}>
          <span className="mx-1 text-slate-400 dark:text-slate-500">
             <ChevronRightIcon />
          </span>
          <button
            onClick={() => navigateTo(index)}
            className="p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors truncate max-w-xs"
          >
            {part}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;
