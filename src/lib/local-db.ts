/**
 * Twinova's browser-local database.
 * All personal data is stored in IndexedDB on the current browser/device.
 * It is intentionally not a cloud sync or server-side authentication system.
 */

const DB_NAME = "twinova-local";
const DB_VERSION = 1;
const TABLES = ["accounts", "profiles", "tasks", "events", "mood_logs", "threads", "messages"] as const;
export type LocalTable = (typeof TABLES)[number];

type Row = Record<string, unknown>;

let dbPromise: Promise<IDBDatabase> | undefined;

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

export function openLocalDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("This browser does not support IndexedDB."));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const table of TABLES) {
          if (!db.objectStoreNames.contains(table)) {
            db.createObjectStore(table, { keyPath: table === "accounts" ? "email" : "id" });
          }
        }
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error ?? new Error("Could not open local database"));
      request.onblocked = () => reject(new Error("Twinova storage upgrade is blocked by another open tab. Close other Twinova tabs and retry."));
    }).catch((error) => {
      dbPromise = undefined;
      throw error;
    });
  }
  return dbPromise;
}

export async function getAllLocalRows(table: LocalTable): Promise<Row[]> {
  const db = await openLocalDatabase();
  const tx = db.transaction(table, "readonly");
  const rows = await requestResult(tx.objectStore(table).getAll());
  return rows as Row[];
}

export async function getLocalAccount(email: string): Promise<Row | undefined> {
  const db = await openLocalDatabase();
  const tx = db.transaction("accounts", "readonly");
  return (await requestResult(tx.objectStore("accounts").get(email.toLowerCase()))) as Row | undefined;
}

export async function putLocalRows(table: LocalTable, rows: Row | Row[]): Promise<void> {
  const db = await openLocalDatabase();
  const tx = db.transaction(table, "readwrite");
  const store = tx.objectStore(table);
  for (const row of Array.isArray(rows) ? rows : [rows]) store.put(row);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Could not save local data"));
    tx.onabort = () => reject(tx.error ?? new Error("Local data save was cancelled"));
  });
}

export async function deleteLocalAccount(email: string): Promise<void> {
  const db = await openLocalDatabase();
  const tx = db.transaction("accounts", "readwrite");
  tx.objectStore("accounts").delete(email.toLowerCase());
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Could not delete local account"));
  });
}

export function getCurrentLocalSession(): { user: { id: string; email: string; user_metadata?: Record<string, unknown> }; access_token: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("twinova-local-session");
    if (!raw) return null;
    const session = JSON.parse(raw) as { user?: { id?: string; email?: string; user_metadata?: Record<string, unknown> }; access_token?: string };
    if (!session.user?.id || !session.user.email || !session.access_token) return null;
    return session as { user: { id: string; email: string; user_metadata?: Record<string, unknown> }; access_token: string };
  } catch {
    return null;
  }
}

export function getCurrentLocalUserId(): string | null {
  return getCurrentLocalSession()?.user.id ?? null;
}

export function createLocalId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function isLocalTable(value: string): value is Exclude<LocalTable, "accounts"> {
  return ["profiles", "tasks", "events", "mood_logs", "threads", "messages"].includes(value);
}
