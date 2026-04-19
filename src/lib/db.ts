'use client';

import type { Project } from '@/types';

const DB_NAME = 'CodeCrafterAI';
const DB_VERSION = 1;
const PROJECTS_STORE = 'projects';
const CHAT_STORE = 'chat_data'; // Reserved for chat functionality

let db: IDBDatabase | null = null;

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject('IndexedDB is not available in this environment.');
    }
    
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject('Error opening database');
    };

    request.onsuccess = event => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onupgradeneeded = event => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(PROJECTS_STORE)) {
        dbInstance.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
      }
      if (!dbInstance.objectStoreNames.contains(CHAT_STORE)) {
        dbInstance.createObjectStore(CHAT_STORE, { keyPath: 'key' });
      }
    };
  });
};

export const saveProject = async (project: Project): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([PROJECTS_STORE], 'readwrite');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.put(project);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      console.error('Save project transaction error:', transaction.error);
      reject('Error saving project');
    };
  });
};

export const getProjects = async (): Promise<Project[]> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([PROJECTS_STORE], 'readonly');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result.sort((a, b) => b.updatedAt - a.updatedAt));
    };
    request.onerror = () => {
      console.error('Get projects request error:', request.error);
      reject('Error fetching projects');
    };
  });
};

export const deleteProject = async (id: string): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([PROJECTS_STORE], 'readwrite');
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.delete(id);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      console.error('Delete project transaction error:', transaction.error);
      reject('Error deleting project');
    };
  });
};

export const clearProjectData = async (projectId: string): Promise<void> => {
  // This is a placeholder. True implementation is complex as it requires
  // clearing storage (localStorage, IndexedDB) for a sandboxed iframe.
  // This would typically involve a postMessage API that the generated code
  // would need to listen for.
  console.log(`[Placeholder] Clearing local data for project ${projectId}.`);
  return Promise.resolve();
};

// Generic get/set for other data like chat settings
export const setDBKey = async (key: string, value: any): Promise<void> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([CHAT_STORE], 'readwrite');
        const store = transaction.objectStore(CHAT_STORE);
        store.put({ key, value });
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject('Error setting DB key');
    });
};

export const getDBKey = async (key: string): Promise<any> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([CHAT_STORE], 'readonly');
        const store = transaction.objectStore(CHAT_STORE);
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result?.value);
        request.onerror = () => reject('Error getting DB key');
    });
};

export const clearAllData = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject('IndexedDB is not available in this environment.');
    }
    
    // It's crucial to close the existing connection before deleting the database.
    if (db) {
      db.close();
      db = null;
    }

    const request = indexedDB.deleteDatabase(DB_NAME);

    request.onerror = (event) => {
      console.error("Error deleting database.", event);
      reject('Error deleting database.');
    };

    request.onsuccess = () => {
      console.log("Database deleted successfully.");
      resolve();
    };

    request.onblocked = () => {
      // This happens if the db is open in other tabs.
      console.warn("Database deletion is blocked. Please close other tabs with this app open.");
      reject('Veritabanı silme engellendi. Lütfen bu uygulamanın açık olduğu diğer sekmeleri kapatın.');
    };
  });
};
