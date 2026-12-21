// Fix: Import React to provide the 'React' namespace for types like React.MouseEvent.
import React, { useState, useCallback } from 'react';
import { ContextMenuState, FileSystemItem } from '../types';

const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    x: 0,
    y: 0,
    visible: false,
    item: null,
  });

  const handleContextMenu = useCallback((e: React.MouseEvent, item: FileSystemItem | null = null) => {
    e.preventDefault();
    const targetItem = item || findItemFromPath(e.target as HTMLElement);
    
    if (targetItem) {
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            visible: true,
            item: targetItem,
        });
    } else {
       // If no item is found, we can choose to either not show the menu or show a generic one.
       // Here we choose not to show it.
       closeContextMenu();
    }
  }, []);

  const closeContextMenu = useCallback(() => {
    if (contextMenu.visible) {
      setContextMenu(prev => ({ ...prev, visible: false, item: null }));
    }
  }, [contextMenu.visible]);
  
  // This is a helper to find the item if the context menu is triggered on a child element
  // It relies on a data-path attribute on the FileItem root.
  const findItemFromPath = (target: HTMLElement | null): FileSystemItem | null => {
      // In a real app, you would get the full item details from your state based on the path
      // For this example, we'll just extract what we can. This is a simplification.
      const el = target?.closest('[data-path]');
      if (el) {
          // This part is tricky without access to the full `pathContent` list.
          // In a real app, `handleContextMenu` would receive the item directly.
          // The direct `item` passing is already implemented in FileGrid/List.
          // This function is a fallback.
          return null; 
      }
      return null;
  }

  return { contextMenu, handleContextMenu, closeContextMenu };
};

export default useContextMenu;