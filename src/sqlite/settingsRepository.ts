import { getDatabase } from './db';

export type ThemeMode = 'dark' | 'light';

export interface TimerSettings {
  focusMinutes: number;
  breakMinutes: number;
  theme: ThemeMode;
}

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  breakMinutes: 10,
  theme: 'dark',
};

const STORAGE_KEY = 'pomodoro_timer_settings_v1';

interface SettingsRow {
  focus_minutes: number;
  break_minutes: number;
  theme: string;
}

export async function getTimerSettings(): Promise<TimerSettings> {
  const db = await getDatabase();
  if (!db) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_TIMER_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<TimerSettings>;
      return {
        focusMinutes: parsed.focusMinutes ?? DEFAULT_TIMER_SETTINGS.focusMinutes,
        breakMinutes: parsed.breakMinutes ?? DEFAULT_TIMER_SETTINGS.breakMinutes,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
      };
    } catch {
      return { ...DEFAULT_TIMER_SETTINGS };
    }
  }

  const rows = await db.select<SettingsRow[]>(
    'SELECT focus_minutes, break_minutes, theme FROM timer_settings WHERE id = 1'
  );

  if (rows.length === 0) {
    await saveTimerSettings(DEFAULT_TIMER_SETTINGS);
    return { ...DEFAULT_TIMER_SETTINGS };
  }

  const row = rows[0];
  return {
    focusMinutes: row.focus_minutes,
    breakMinutes: row.break_minutes,
    theme: row.theme === 'light' ? 'light' : 'dark',
  };
}

export async function saveTimerSettings(settings: TimerSettings): Promise<void> {
  const safeSettings: TimerSettings = {
    focusMinutes: Math.max(1, Math.round(settings.focusMinutes)),
    breakMinutes: Math.max(1, Math.round(settings.breakMinutes)),
    theme: settings.theme === 'light' ? 'light' : 'dark',
  };

  const db = await getDatabase();
  if (!db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeSettings));
    return;
  }

  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO timer_settings (id, focus_minutes, break_minutes, theme, updated_at)
     VALUES (1, $1, $2, $3, $4)
     ON CONFLICT(id) DO UPDATE SET
       focus_minutes = excluded.focus_minutes,
       break_minutes = excluded.break_minutes,
       theme = excluded.theme,
       updated_at = excluded.updated_at`,
    [safeSettings.focusMinutes, safeSettings.breakMinutes, safeSettings.theme, now]
  );
}
