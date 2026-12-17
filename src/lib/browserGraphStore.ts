import type { CSNode } from '@/types/taxonomy';
import { CSNodeSchema } from '@/lib/schemas';
import {
  CandidateFitRatingSchema,
  LockedCapstoneStateSchema,
  type CandidateFitRating,
  type LockedCapstoneState,
} from '@/lib/capstonePlanner';

const IDB_NAME = 'project-dreamer-db';
const IDB_VERSION = 1;
const IDB_STORE = 'expanded_nodes';
const LS_NODES_FALLBACK_KEY = 'project-dreamer-expanded-nodes-v1';
const LS_BYOK_KEY = 'project-dreamer-byok-v1';
const LS_LOCKED_CAPSTONE_KEY = 'project-dreamer-locked-capstone-v1';
const LS_FIT_RATINGS_KEY = 'project-dreamer-fit-ratings-v1';
const LS_SEARCH_HISTORY_KEY = 'project-dreamer-search-history-v1';

export type ByokProvider = 'auto' | 'gemini' | 'openai';

export interface ByokSettings {
  provider: ByokProvider;
  apiKey: string;
  model: string;
  baseUrl: string;
}

export const DEFAULT_BYOK_SETTINGS: ByokSettings = {
  provider: 'auto',
  apiKey: '',
  model: '',
  baseUrl: '',
};

export function loadByokSettings(): ByokSettings {
  if (typeof window === 'undefined') return DEFAULT_BYOK_SETTINGS;
  try {
    const raw = window.localStorage.getItem(LS_BYOK_KEY);
    if (!raw) return DEFAULT_BYOK_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    return {
      provider:
        parsed.provider === 'gemini' || parsed.provider === 'openai'
          ? parsed.provider
          : 'auto',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model: typeof parsed.model === 'string' ? parsed.model : '',
      baseUrl: typeof parsed.baseUrl === 'string' ? parsed.baseUrl : '',
    };
  } catch {
    return DEFAULT_BYOK_SETTINGS;
  }
}

export function saveByokSettings(settings: ByokSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_BYOK_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}

function openNodesDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

function validateNodeArray(items: unknown): CSNode[] {
  if (!Array.isArray(items)) return [];
  const valid: CSNode[] = [];
  for (const item of items) {
    const parsed = CSNodeSchema.safeParse(item);
    if (parsed.success) {
      valid.push(parsed.data);
    }
  }
  return valid;
}

export async function loadBrowserExpandedNodes(): Promise<CSNode[]> {
  if (typeof window === 'undefined') return [];

  if ('indexedDB' in window) {
    try {
      const db = await openNodesDatabase();
      const rows = await new Promise<unknown[]>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result ?? []);
        req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
      });
      db.close();
      const validated = validateNodeArray(rows);
      if (validated.length > 0) return validated;
    } catch {
      // Fall back to localStorage
    }
  }

  try {
    const raw = window.localStorage.getItem(LS_NODES_FALLBACK_KEY);
    if (!raw) return [];
    return validateNodeArray(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function saveBrowserExpandedNodes(
  nodesToUpsert: CSNode[]
): Promise<void> {
  if (typeof window === 'undefined' || nodesToUpsert.length === 0) return;

  const existing = await loadBrowserExpandedNodes();
  const mergedMap = new Map(existing.map((n) => [n.id, n]));
  for (const node of nodesToUpsert) {
    mergedMap.set(node.id, node);
  }
  const merged = Array.from(mergedMap.values());

  if ('indexedDB' in window) {
    try {
      const db = await openNodesDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        for (const node of nodesToUpsert) {
          store.put(node);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error ?? new Error('IndexedDB write failed'));
      });
      db.close();
    } catch {
      // Continue to localStorage backup
    }
  }

  try {
    window.localStorage.setItem(LS_NODES_FALLBACK_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
}

export async function clearBrowserExpandedNodes(): Promise<void> {
  if (typeof window === 'undefined') return;

  if ('indexedDB' in window) {
    try {
      const db = await openNodesDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error ?? new Error('IndexedDB clear failed'));
      });
      db.close();
    } catch {
      // Ignore
    }
  }

  try {
    window.localStorage.removeItem(LS_NODES_FALLBACK_KEY);
  } catch {
    // Ignore
  }
}

export function mergeNodesById(base: CSNode[], overlay: CSNode[]): CSNode[] {
  const map = new Map(base.map((n) => [n.id, n]));
  for (const node of overlay) {
    const prev = map.get(node.id);
    if (prev) {
      map.set(node.id, {
        ...prev,
        ...node,
        hasChildren: prev.hasChildren || node.hasChildren,
      });
    } else {
      map.set(node.id, node);
    }
  }
  return Array.from(map.values());
}

export function loadLockedCapstone(): LockedCapstoneState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LS_LOCKED_CAPSTONE_KEY);
    if (!raw) return null;
    const parsed = LockedCapstoneStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveLockedCapstone(state: LockedCapstoneState | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!state) {
      window.localStorage.removeItem(LS_LOCKED_CAPSTONE_KEY);
    } else {
      window.localStorage.setItem(LS_LOCKED_CAPSTONE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadFitRatings(): Record<string, CandidateFitRating> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LS_FIT_RATINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const valid: Record<string, CandidateFitRating> = {};
    for (const [nodeId, rating] of Object.entries(parsed)) {
      const checked = CandidateFitRatingSchema.safeParse(rating);
      if (checked.success) {
        valid[nodeId] = checked.data;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function saveFitRatings(
  ratings: Record<string, CandidateFitRating>
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_FIT_RATINGS_KEY, JSON.stringify(ratings));
  } catch {
    // Ignore storage errors
  }
}

export function loadSearchHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LS_SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
  } catch {
    return [];
  }
}

export function saveSearchHistory(history: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = history
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    window.localStorage.setItem(LS_SEARCH_HISTORY_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors
  }
}
