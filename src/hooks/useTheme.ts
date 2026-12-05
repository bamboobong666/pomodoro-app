import { useEffect } from 'react';
import { ThemeMode } from '../sqlite/settingsRepository';

export function useTheme(theme: ThemeMode): void {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
}
