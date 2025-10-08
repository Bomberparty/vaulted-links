
import { openDB, IDBPDatabase } from 'idb';
import { Vault } from '../types';

const DB_NAME = 'vaulted-links-db';
const VAULTS_STORE_NAME = 'vaults';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(VAULTS_STORE_NAME)) {
          db.createObjectStore(VAULTS_STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveVault(vault: Vault): Promise<void> {
  const db = await getDb();
  await db.put(VAULTS_STORE_NAME, vault);
}

export async function getVault(id: string): Promise<Vault | undefined> {
  const db = await getDb();
  return db.get(VAULTS_STORE_NAME, id);
}

export async function getAllVaults(): Promise<Vault[]> {
  const db = await getDb();
  return db.getAll(VAULTS_STORE_NAME);
}

export async function deleteVault(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(VAULTS_STORE_NAME, id);
}
