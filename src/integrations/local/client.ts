/**
 * Compatibility adapter for the app's previous Supabase query calls.
 * It stores application data in IndexedDB and provides local-only auth.
 * There is no connection to Supabase, Lovable Cloud, or any remote database.
 */
import {
  createLocalId,
  deleteLocalAccount,
  getAllLocalRows,
  getCurrentLocalSession,
  getCurrentLocalUserId,
  getLocalAccount,
  putLocalRows,
  type LocalTable,
} from "@/lib/local-db";

 type AnyRow = Record<string, any>;
type Result = { data: any; error: { message: string } | null };
type Filter = { kind: string; column: string; value?: any; operator?: string };

const SESSION_KEY = "twinova-local-session";
const authListeners = new Set<(event: string, session: any) => void>();

function errorResult(message: string): Result {
  return { data: null, error: { message } };
}

function getStoredSession() {
  return getCurrentLocalSession();
}

function saveSession(user: AnyRow | null) {
  if (typeof window === "undefined") return null;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
    for (const listener of authListeners) listener("SIGNED_OUT", null);
    return null;
  }
  const session = {
    access_token: `local.${user.id}.${createLocalId()}`,
    token_type: "bearer",
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
    user,
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  for (const listener of authListeners) listener("SIGNED_IN", session);
  return session;
}

async function passwordDigest(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Secure password storage is unavailable in this browser. Use a current browser over HTTPS.");
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations: 120_000, hash: "SHA-256" },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function projectFields(row: AnyRow, fields?: string) {
  if (!fields || fields.trim() === "*") return row;
  const result: AnyRow = {};
  for (const field of fields.split(",").map((part) => part.trim()).filter(Boolean)) {
    if (field in row) result[field] = row[field];
  }
  return result;
}

function compare(rowValue: any, operator: string, value: any): boolean {
  switch (operator) {
    case "eq": return rowValue === value;
    case "neq": return rowValue !== value;
    case "gte": return rowValue != null && String(rowValue) >= String(value);
    case "lte": return rowValue != null && String(rowValue) <= String(value);
    case "gt": return rowValue != null && rowValue > value;
    case "lt": return rowValue != null && rowValue < value;
    case "ilike": {
      const needle = String(value ?? "").replaceAll("%", "").toLowerCase();
      return String(rowValue ?? "").toLowerCase().includes(needle);
    }
    default: return true;
  }
}

class LocalQuery implements PromiseLike<Result> {
  private action: "select" | "insert" | "update" | "delete" = "select";
  private payload: AnyRow | AnyRow[] | null = null;
  private filters: Filter[] = [];
  private sort: { column: string; ascending: boolean; nullsFirst?: boolean }[] = [];
  private maxRows?: number;
  private fields = "*";
  private one: "single" | "maybeSingle" | null = null;

  constructor(private readonly table: Exclude<LocalTable, "accounts">) {}

  select(fields = "*") { this.fields = fields; return this; }
  insert(rows: AnyRow | AnyRow[]) { this.action = "insert"; this.payload = rows; return this; }
  update(values: AnyRow) { this.action = "update"; this.payload = values; return this; }
  delete() { this.action = "delete"; return this; }
  eq(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "eq", value }); return this; }
  neq(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "neq", value }); return this; }
  gte(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "gte", value }); return this; }
  lte(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "lte", value }); return this; }
  gt(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "gt", value }); return this; }
  lt(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "lt", value }); return this; }
  ilike(column: string, value: any) { this.filters.push({ kind: "and", column, operator: "ilike", value }); return this; }
  not(column: string, operator: string, value: any) { this.filters.push({ kind: "not", column, operator, value }); return this; }
  or(expression: string) { this.filters.push({ kind: "or", column: "", value: expression }); return this; }
  order(column: string, options: { ascending?: boolean; nullsFirst?: boolean } = {}) {
    this.sort.push({ column, ascending: options.ascending ?? true, nullsFirst: options.nullsFirst });
    return this;
  }
  limit(count: number) { this.maxRows = count; return this; }
  single() { this.one = "single"; return this.execute(); }
  maybeSingle() { this.one = "maybeSingle"; return this.execute(); }

  then<TResult1 = Result, TResult2 = never>(
    onfulfilled?: ((value: Result) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private matchesOr(row: AnyRow, expression: string): boolean {
    const clauses = expression.split(",");
    return clauses.some((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\.(eq|neq|ilike|gte|lte)\.(.*)$/);
      return match ? compare(row[match[1]], match[2], match[3]) : false;
    });
  }

  private matches(row: AnyRow): boolean {
    const userId = getCurrentLocalUserId();
    if (this.table === "profiles") {
      if (!userId || row.id !== userId) return false;
    } else if (!userId || row.user_id !== userId) {
      return false;
    }
    return this.filters.every((filter) => {
      if (filter.kind === "or") return this.matchesOr(row, String(filter.value ?? ""));
      if (filter.kind === "not") {
        if (filter.operator === "is" && filter.value === null) return row[filter.column] != null;
        return true;
      }
      return compare(row[filter.column], filter.operator ?? "eq", filter.value);
    });
  }

  private async execute(): Promise<Result> {
    try {
      const userId = getCurrentLocalUserId();
      if (this.action !== "select" && !userId) return errorResult("Please create or select a local Twinova profile first.");

      if (this.action === "insert") {
        const inputRows = (Array.isArray(this.payload) ? this.payload : [this.payload]).filter(Boolean) as AnyRow[];
        const rows = inputRows.map((input) => {
          const now = new Date().toISOString();
          const row: AnyRow = { ...input };
          row.id ??= createLocalId();
          if (this.table !== "profiles") row.user_id ??= userId;
          row.created_at ??= now;
          if (this.table === "threads" || this.table === "events" || this.table === "tasks") row.updated_at ??= now;
          if (this.table === "tasks") {
            row.status ??= "todo";
            row.priority ??= "medium";
          }
          if (this.table === "mood_logs") row.logged_at ??= now;
          if (this.table === "threads") row.title ??= "New chat";
          if (this.table === "messages") row.parts ??= [{ type: "text", text: row.content ?? "" }];
          return row;
        });
        await putLocalRows(this.table, rows);
        const data = rows.map((row) => projectFields(row, this.fields));
        return { data: this.one ? data[0] ?? null : data, error: null };
      }

      const allRows = await getAllLocalRows(this.table);
      const selected = allRows.filter((row) => this.matches(row));

      if (this.action === "update") {
        const updated = selected.map((row) => ({ ...row, ...(this.payload as AnyRow), updated_at: new Date().toISOString() }));
        if (updated.length) await putLocalRows(this.table, updated);
        return { data: null, error: null };
      }

      if (this.action === "delete") {
        const db = await import("@/lib/local-db").then((module) => module.openLocalDatabase());
        const stores = this.table === "threads" ? ["threads", "messages"] : this.table;
        const tx = db.transaction(stores, "readwrite");
        const store = tx.objectStore(this.table);
        for (const row of selected) store.delete(row.id);
        // Supabase previously cascaded messages when a thread was deleted.
        // Keep the same behavior in IndexedDB so chat history does not orphan.
        if (this.table === "threads" && selected.length > 0) {
          const messageStore = tx.objectStore("messages");
          const deletedThreadIds = new Set(selected.map((row) => row.id));
          const request = messageStore.getAll();
          request.onsuccess = () => {
            for (const message of request.result as AnyRow[]) {
              if (message.user_id === getCurrentLocalUserId() && deletedThreadIds.has(message.thread_id)) {
                messageStore.delete(message.id);
              }
            }
          };
        }
        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error ?? new Error("Could not delete local records"));
          tx.onabort = () => reject(tx.error ?? new Error("Local delete was cancelled"));
        });
        return { data: null, error: null };
      }

      let rows = selected;
      for (const sort of [...this.sort].reverse()) {
        rows = [...rows].sort((a, b) => {
          const av = a[sort.column];
          const bv = b[sort.column];
          if (av == null && bv == null) return 0;
          if (av == null) return sort.nullsFirst === false ? 1 : -1;
          if (bv == null) return sort.nullsFirst === false ? -1 : 1;
          const result = av < bv ? -1 : av > bv ? 1 : 0;
          return sort.ascending ? result : -result;
        });
      }
      if (this.maxRows !== undefined) rows = rows.slice(0, Math.max(0, this.maxRows));
      const data = rows.map((row) => projectFields(row, this.fields));
      if (this.one === "single") {
        return data.length === 1 ? { data: data[0], error: null } : errorResult(`Expected one ${this.table} row, found ${data.length}.`);
      }
      if (this.one === "maybeSingle") return { data: data[0] ?? null, error: null };
      return { data, error: null };
    } catch (error) {
      return errorResult(error instanceof Error ? error.message : "Local database operation failed.");
    }
  }
}

async function currentSessionUser() {
  const session = getStoredSession();
  return session?.user ?? null;
}

export const localDb = {
  from(tableName: string) {
    if (!(["profiles", "tasks", "events", "mood_logs", "threads", "messages"] as string[]).includes(tableName)) {
      throw new Error(`Unknown local table: ${tableName}`);
    }
    return new LocalQuery(tableName as Exclude<LocalTable, "accounts">);
  },
  auth: {
    async getSession() {
      const session = getStoredSession();
      return { data: { session }, error: null };
    },
    async getUser() {
      const user = await currentSessionUser();
      return { data: { user }, error: null };
    },
    async signUp({ email, password, options }: { email: string; password: string; options?: { data?: AnyRow } }) {
      try {
        const normalizedEmail = email.trim().toLowerCase();
        if (await getLocalAccount(normalizedEmail)) return { data: { user: null, session: null }, error: { message: "An account with this email already exists." } };
        if (password.length < 8) return { data: { user: null, session: null }, error: { message: "Password must be at least 8 characters." } };
        const user = { id: createLocalId(), email: normalizedEmail, user_metadata: options?.data ?? {} };
        const salt = createLocalId();
        const password_hash = await passwordDigest(password, salt);
        await putLocalRows("accounts", { email: normalizedEmail, user_id: user.id, password_salt: salt, password_hash, created_at: new Date().toISOString() });
        await putLocalRows("profiles", { id: user.id, display_name: String(options?.data?.full_name ?? normalizedEmail.split("@")[0]), ai_personality: "friendly", created_at: new Date().toISOString() });
        const session = saveSession(user);
        return { data: { user, session }, error: null };
      } catch (error) {
        return { data: { user: null, session: null }, error: { message: error instanceof Error ? error.message : "Could not create local profile." } };
      }
    },
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const normalizedEmail = email.trim().toLowerCase();
        const account = await getLocalAccount(normalizedEmail) as AnyRow | undefined;
        if (!account) return { data: { user: null, session: null }, error: { message: "Invalid email or password." } };
        const digest = await passwordDigest(password, String(account.password_salt));
        if (digest !== account.password_hash) return { data: { user: null, session: null }, error: { message: "Invalid email or password." } };
        const user = { id: String(account.user_id), email: normalizedEmail, user_metadata: {} };
        const session = saveSession(user);
        return { data: { user, session }, error: null };
      } catch (error) {
        return { data: { user: null, session: null }, error: { message: error instanceof Error ? error.message : "Could not sign in." } };
      }
    },
    async signOut() { saveSession(null); return { error: null }; },
    onAuthStateChange(callback: (event: string, session: any) => void) {
      authListeners.add(callback);
      return { data: { subscription: { unsubscribe: () => authListeners.delete(callback) } } };
    },
    async updateUser(attributes: { password?: string }) {
      const session = getStoredSession();
      if (!session) return { data: { user: null }, error: { message: "No local profile is signed in." } };
      if (attributes.password) {
        if (attributes.password.length < 8) return { data: { user: session.user }, error: { message: "Password must be at least 8 characters." } };
        const salt = createLocalId();
        const password_hash = await passwordDigest(attributes.password, salt);
        await putLocalRows("accounts", { email: session.user.email, user_id: session.user.id, password_salt: salt, password_hash, updated_at: new Date().toISOString() });
      }
      return { data: { user: session.user }, error: null };
    },
    async resetPasswordForEmail() {
      return { error: { message: "Email-based password recovery is not available for browser-local profiles. Sign in and change your password in Settings." } };
    },
    async resend() { return { error: { message: "Email verification is not used for local profiles." } }; },
    async verifyOtp() { return { data: null, error: { message: "Email verification is not used for local profiles." } }; },
    async deleteUser() {
      const session = getStoredSession();
      if (!session) return { error: { message: "No local profile is signed in." } };
      await deleteLocalAccount(session.user.email);
      saveSession(null);
      return { error: null };
    },
  },
};
