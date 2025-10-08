import { VaultMeta, FileSystemItem } from '../types';

export async function pickDirectory(): Promise<FileSystemDirectoryHandle | null> {
    if (!('showDirectoryPicker' in window)) {
        alert('Your browser does not support the File System Access API. Please use a Chromium-based browser like Chrome or Edge.');
        return null;
    }
    try {
        // Fix: Cast window to any to access showDirectoryPicker without TypeScript errors due to missing typings.
        const handle = await (window as any).showDirectoryPicker();
        return handle;
    } catch (e) {
        console.info('User cancelled directory picker.');
        return null;
    }
}

export async function readVaultMeta(dirHandle: FileSystemDirectoryHandle): Promise<VaultMeta | null> {
    try {
        const metaFileHandle = await dirHandle.getFileHandle('.linker.metadata.json', { create: false });
        const file = await metaFileHandle.getFile();
        const text = await file.text();
        return JSON.parse(text) as VaultMeta;
    } catch (e) {
        console.error("Could not read .linker.metadata.json", e);
        return null;
    }
}

export async function verifyPermission(dirHandle: FileSystemDirectoryHandle, request = false): Promise<boolean> {
    const options = { mode: 'read' as const };
    // Fix: Cast dirHandle to any to access queryPermission without TypeScript errors due to missing typings.
    if ((await (dirHandle as any).queryPermission(options)) === 'granted') {
        return true;
    }
    // Fix: Cast dirHandle to any to access requestPermission without TypeScript errors due to missing typings.
    if (request && (await (dirHandle as any).requestPermission(options)) === 'granted') {
        return true;
    }
    return false;
}

async function resolvePathToHandle(rootHandle: FileSystemDirectoryHandle, path: string): Promise<FileSystemDirectoryHandle> {
    if (path === '/' || path === '') {
        return rootHandle;
    }
    const parts = path.split('/').filter(p => p);
    let currentHandle = rootHandle;
    for (const part of parts) {
        currentHandle = await currentHandle.getDirectoryHandle(part);
    }
    return currentHandle;
}

export async function listDirectoryContents(rootHandle: FileSystemDirectoryHandle, path: string): Promise<FileSystemItem[]> {
    const dirHandle = await resolvePathToHandle(rootHandle, path);
    const items: FileSystemItem[] = [];
    
    for await (const [name, handle] of dirHandle.entries()) {
        const itemPath = [path, name].join('/').replace(/\/+/g, '/');
        if (handle.kind === 'file') {
            // Fix: Cast handle to FileSystemFileHandle to access getFile method, as TypeScript doesn't narrow it from FileSystemHandle here.
            const file = await (handle as FileSystemFileHandle).getFile();
            items.push({
                name,
                kind: 'file',
                handle,
                size: file.size,
                lastModified: file.lastModified,
                path: itemPath,
            });
        } else if (handle.kind === 'directory') {
            items.push({
                name,
                kind: 'directory',
                handle,
                path: itemPath,
            });
        }
    }
    items.sort((a, b) => {
        if (a.kind === 'directory' && b.kind === 'file') return -1;
        if (a.kind === 'file' && b.kind === 'directory') return 1;
        return a.name.localeCompare(b.name);
    });

    return items;
}

export async function openFile(fileHandle: FileSystemFileHandle) {
    const file = await fileHandle.getFile();
    const url = URL.createObjectURL(file);
    window.open(url, '_blank');
    // Object URLs are automatically revoked when the document is unloaded.
    // For a long-lived app, you might want to manage this more explicitly.
    // URL.revokeObjectURL(url);
}

export async function resolvePath(rootHandle: FileSystemDirectoryHandle, relPath: string): Promise<FileSystemHandle> {
    const parts = relPath.replace(/^\//, '').split('/').filter(Boolean);
    let currentHandle = rootHandle;

    if (parts.length === 0) {
        return rootHandle;
    }

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i < parts.length - 1) {
            currentHandle = await (currentHandle as any).getDirectoryHandle(part);
        } else {
            // Last part of the path, could be a file or a directory
            try {
                return await (currentHandle as any).getFileHandle(part);
            } catch (e) {
                // If getFileHandle fails, it must be a directory
                return await (currentHandle as any).getDirectoryHandle(part);
            }
        }
    }
    return currentHandle;
}
