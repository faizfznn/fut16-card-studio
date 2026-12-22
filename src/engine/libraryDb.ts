import { DEFAULT_LINEUP_STATE } from '../data/formations';
import {
  libraryCardItemSchema,
  lineupStateSchema,
  type LibraryCardItem,
  type LineupState,
} from '../schemas/lineupSchema';

const DB_NAME = 'fut16-card-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'card-library';
const LINEUP_STORAGE_KEY = 'fut16-card-studio:lineup:v1';

function openLibraryDb(): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getAllLibraryCards(): Promise<LibraryCardItem[]> {
  try {
    const db = await openLibraryDb();
    return await new Promise<LibraryCardItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rawItems: unknown = req.result;
        if (!Array.isArray(rawItems)) {
          resolve([]);
          return;
        }
        const validated: LibraryCardItem[] = [];
        for (const item of rawItems) {
          const parsed = libraryCardItemSchema.safeParse(item);
          if (parsed.success) {
            validated.push(parsed.data);
          }
        }
        resolve(validated.toSorted((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () =>
        reject(req.error ?? new Error('Failed reading card library'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveLibraryCard(card: LibraryCardItem): Promise<void> {
  try {
    const db = await openLibraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(card);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed saving card to library'));
      };
    });
  } catch {
    // Fallback gracefully to in-memory React state when IndexedDB is restricted
  }
}

export async function deleteLibraryCard(id: string): Promise<void> {
  try {
    const db = await openLibraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed deleting card from library'));
      };
    });
  } catch {
    // Ignore when IndexedDB is unavailable
  }
}

export async function clearLibraryCards(): Promise<void> {
  try {
    const db = await openLibraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Failed clearing card library'));
      };
    });
  } catch {
    // Ignore when IndexedDB is unavailable
  }
}

export function loadPersistedLineupState(): LineupState {
  try {
    const raw = window.localStorage.getItem(LINEUP_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_LINEUP_STATE;
    }
    const parsedJson: unknown = JSON.parse(raw);
    const result = lineupStateSchema.safeParse(parsedJson);
    if (result.success) {
      return result.data;
    }
    return DEFAULT_LINEUP_STATE;
  } catch {
    return DEFAULT_LINEUP_STATE;
  }
}

export function persistLineupState(state: LineupState): void {
  try {
    window.localStorage.setItem(LINEUP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    try {
      const lightweight: LineupState = {
        ...state,
        copy: { ...state.copy, campusLogoDataUrl: null },
      };
      window.localStorage.setItem(LINEUP_STORAGE_KEY, JSON.stringify(lightweight));
    } catch {
      // Storage unavailable
    }
  }
}

export function clearPersistedLineupState(): void {
  try {
    window.localStorage.removeItem(LINEUP_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
