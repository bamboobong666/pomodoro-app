import Database from '@tauri-apps/plugin-sql';

const DB_URL = 'sqlite:pomodoro.db';

let dbInstance: Database | null = null;
let initPromise: Promise<Database | null> | null = null;

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

async function runMigrations(db: Database): Promise<void> {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS timer_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      focus_minutes INTEGER NOT NULL DEFAULT 25,
      break_minutes INTEGER NOT NULL DEFAULT 10,
      theme TEXT NOT NULL DEFAULT 'dark',
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS pomodoro_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('focus', 'break')),
      duration_minutes INTEGER NOT NULL,
      completed_rounds INTEGER NOT NULL DEFAULT 1,
      date_key TEXT NOT NULL,
      completed_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_sessions_date_key
    ON pomodoro_sessions(date_key)
  `);
}

export async function getDatabase(): Promise<Database | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  if (dbInstance) {
    return dbInstance;
  }
  if (!initPromise) {
    initPromise = (async () => {
      const db = await Database.load(DB_URL);
      await runMigrations(db);
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}
