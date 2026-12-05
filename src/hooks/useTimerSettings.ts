import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_TIMER_SETTINGS,
  getTimerSettings,
  saveTimerSettings,
  ThemeMode,
  TimerSettings,
} from '../sqlite/settingsRepository';

export function useTimerSettings() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getTimerSettings()
      .then((loaded) => {
        if (active) {
          setSettings(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateDurations = useCallback(
    async ({
      focusMinutes,
      breakMinutes,
    }: Pick<TimerSettings, 'focusMinutes' | 'breakMinutes'>) => {
      const next: TimerSettings = {
        ...settings,
        focusMinutes: Math.max(1, Math.round(focusMinutes)),
        breakMinutes: Math.max(1, Math.round(breakMinutes)),
      };
      setSettings(next);
      await saveTimerSettings(next);
    },
    [settings]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme: ThemeMode = settings.theme === 'dark' ? 'light' : 'dark';
    const next: TimerSettings = { ...settings, theme: nextTheme };
    setSettings(next);
    await saveTimerSettings(next);
  }, [settings]);

  return {
    settings,
    loading,
    updateDurations,
    toggleTheme,
  };
}
