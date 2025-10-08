
import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import FileManager from './components/FileManager';
import WelcomeScreen from './components/WelcomeScreen';
import DeepLinkHandler from './components/DeepLinkHandler';
import { useAppContext } from './contexts/AppContext';
import { MenuIcon, XIcon } from './components/Icons';

const App: React.FC = () => {
  const { theme, selectedVault } = useAppContext();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex h-screen w-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <div className={`fixed top-2 left-2 z-20 md:hidden`}>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors shadow-md"
        >
          {isSidebarOpen ? <XIcon /> : <MenuIcon />}
        </button>
      </div>
      
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <main className="flex-1 transition-all duration-300 ease-in-out md:ml-72">
        <div className="h-full w-full p-4 md:p-6 lg:p-8">
          <Routes>
            <Route path="/:vaultId/:encodedPath" element={<DeepLinkHandler />} />
            <Route path="/" element={selectedVault ? <FileManager key={selectedVault.id} /> : <WelcomeScreen />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default App;
