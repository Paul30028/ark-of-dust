/**
 * Unified storage interface decoupling game persistence from browser-specific APIs.
 * Can swap cleanly between browser localStorage, IndexedDB wrappers, or desktop FS (Tauri/Steam).
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class BrowserStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  }

  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {}
  }
}

export function createMemoryStorageAdapter(initial: Record<string, string> = {}): StorageAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

let activeStorageAdapter: StorageAdapter = new BrowserStorageAdapter();

export function getStorageAdapter(): StorageAdapter {
  return activeStorageAdapter;
}

export function setStorageAdapter(adapter: StorageAdapter): void {
  activeStorageAdapter = adapter;
}
