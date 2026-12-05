import { getDatabase } from './db';
import { getTodayDateKey, toLocalDateKey } from '../helper/timeHelper';

export type TimerMode = 'focus' | 'break';

export interface PomodoroSession {
  id: number;
  title: string;
  mode: TimerMode;
  durationMinutes: number;
  completedRounds: number;
  dateKey: string;
  completedAt: string;
}

export interface NewSessionInput {
  title: string;
  mode: TimerMode;
  durationMinutes: number;
}

export interface ActivityStats {
  totalRounds: number;
  totalFocusMinutes: number;
  currentStreak: number;
}

const STORAGE_KEY = 'pomodoro_sessions_v1';

interface SessionRow {
  id: number;
  title: string;
  mode: TimerMode;
  duration_minutes: number;
  completed_rounds: number;
  date_key: string;
  completed_at: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTimerMode(value: unknown): value is TimerMode {
  return value === 'focus' || value === 'break';
}

function isPomodoroSession(value: unknown): value is PomodoroSession {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'number' &&
    typeof value.title === 'string' &&
    isTimerMode(value.mode) &&
    typeof value.durationMinutes === 'number' &&
    typeof value.completedRounds === 'number' &&
    typeof value.dateKey === 'string' &&
    typeof value.completedAt === 'string'
  );
}

function readLocalSessions(): PomodoroSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isPomodoroSession);
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions: PomodoroSession[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function mapRow(row: SessionRow): PomodoroSession {
  return {
    id: row.id,
    title: row.title,
    mode: row.mode,
    durationMinutes: row.duration_minutes,
    completedRounds: row.completed_rounds,
    dateKey: row.date_key,
    completedAt: row.completed_at,
  };
}

export async function recordCompletedSession(input: NewSessionInput): Promise<void> {
  const title = input.title.trim() || 'Untitled Focus';
  const dateKey = getTodayDateKey();
  const completedAt = new Date().toISOString();

  const db = await getDatabase();
  if (!db) {
    const sessions = readLocalSessions();
    const nextId = sessions.length > 0 ? Math.max(...sessions.map((s) => s.id)) + 1 : 1;
    sessions.unshift({
      id: nextId,
      title,
      mode: input.mode,
      durationMinutes: input.durationMinutes,
      completedRounds: 1,
      dateKey,
      completedAt,
    });
    writeLocalSessions(sessions);
    return;
  }

  await db.execute(
    `INSERT INTO pomodoro_sessions (title, mode, duration_minutes, completed_rounds, date_key, completed_at)
     VALUES ($1, $2, $3, 1, $4, $5)`,
    [title, input.mode, input.durationMinutes, dateKey, completedAt]
  );
}

export async function getTodayCompletedRounds(): Promise<number> {
  const todayKey = getTodayDateKey();
  const db = await getDatabase();
  if (!db) {
    return readLocalSessions()
      .filter((s) => s.mode === 'focus' && s.dateKey === todayKey)
      .reduce((sum, s) => sum + s.completedRounds, 0);
  }

  const rows = await db.select<Array<{ total: number | null }>>(
    `SELECT SUM(completed_rounds) as total
     FROM pomodoro_sessions
     WHERE mode = 'focus' AND date_key = $1`,
    [todayKey]
  );
  return rows[0]?.total ?? 0;
}

export async function getHeatmapCounts(): Promise<Record<string, number>> {
  const db = await getDatabase();
  if (!db) {
    const counts: Record<string, number> = {};
    for (const s of readLocalSessions()) {
      if (s.mode === 'focus') {
        counts[s.dateKey] = (counts[s.dateKey] ?? 0) + s.completedRounds;
      }
    }
    return counts;
  }

  const rows = await db.select<Array<{ date_key: string; total: number }>>(
    `SELECT date_key, SUM(completed_rounds) as total
     FROM pomodoro_sessions
     WHERE mode = 'focus'
     GROUP BY date_key`
  );

  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.date_key] = row.total;
  }
  return counts;
}

export async function getContributionTimeline(dateKey?: string): Promise<PomodoroSession[]> {
  const db = await getDatabase();
  if (!db) {
    const sessions = readLocalSessions().filter((s) => s.mode === 'focus');
    const filtered = dateKey ? sessions.filter((s) => s.dateKey === dateKey) : sessions;
    return filtered.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  }

  if (dateKey) {
    const rows = await db.select<SessionRow[]>(
      `SELECT id, title, mode, duration_minutes, completed_rounds, date_key, completed_at
       FROM pomodoro_sessions
       WHERE mode = 'focus' AND date_key = $1
       ORDER BY completed_at DESC`,
      [dateKey]
    );
    return rows.map(mapRow);
  }

  const rows = await db.select<SessionRow[]>(
    `SELECT id, title, mode, duration_minutes, completed_rounds, date_key, completed_at
     FROM pomodoro_sessions
     WHERE mode = 'focus'
     ORDER BY completed_at DESC
     LIMIT 100`
  );
  return rows.map(mapRow);
}

export function calculateStreak(counts: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // If no round today yet, start checking from yesterday
  if (!counts[toLocalDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (counts[toLocalDateKey(cursor)] && counts[toLocalDateKey(cursor)] > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export async function getActivityStats(): Promise<ActivityStats> {
  const counts = await getHeatmapCounts();
  const currentStreak = calculateStreak(counts);

  const db = await getDatabase();
  if (!db) {
    const focusSessions = readLocalSessions().filter((s) => s.mode === 'focus');
    return {
      totalRounds: focusSessions.reduce((sum, s) => sum + s.completedRounds, 0),
      totalFocusMinutes: focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
      currentStreak,
    };
  }

  const rows = await db.select<Array<{ rounds: number | null; minutes: number | null }>>(
    `SELECT SUM(completed_rounds) as rounds, SUM(duration_minutes) as minutes
     FROM pomodoro_sessions
     WHERE mode = 'focus'`
  );

  return {
    totalRounds: rows[0]?.rounds ?? 0,
    totalFocusMinutes: rows[0]?.minutes ?? 0,
    currentStreak,
  };
}
