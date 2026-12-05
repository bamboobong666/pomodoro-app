import { Activity, Moon, Sun, Timer } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { ThemeMode } from '../sqlite/settingsRepository';

interface AppLayoutProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function AppLayout({ theme, onToggleTheme }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <aside
        className="flex w-60 shrink-0 flex-col border-r px-3.5 py-5"
        style={{ background: 'var(--bg-sidebar)', borderColor: 'var(--border)' }}
      >
        <div
          className="mb-4 flex items-center gap-2.5 border-b px-2.5 pb-5 pt-1"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div
            className="grid h-7 w-7 place-items-center rounded-lg text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent-focus), #ff8a65)' }}
          >
            P
          </div>
          <div>
            <div className="text-[15px] font-bold tracking-tight">Pomodoro Focus</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Desktop App v0.1
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive ? 'font-semibold' : 'font-medium'
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? 'var(--bg-subtle)' : 'transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            })}
          >
            <Timer className="h-4 w-4" />
            <span>Timer</span>
          </NavLink>

          <NavLink
            to="/activity"
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive ? 'font-semibold' : 'font-medium'
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? 'var(--bg-subtle)' : 'transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            })}
          >
            <Activity className="h-4 w-4" />
            <span>Activity &amp; Heatmap</span>
          </NavLink>
        </nav>

        <div className="border-t pt-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-[13px] font-medium transition-colors"
            style={{
              background: 'var(--bg-subtle)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{theme === 'dark' ? 'Dark Theme' : 'Light Theme'}</span>
            </span>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              สลับ
            </span>
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-[1120px] flex-1 overflow-y-auto px-9 py-7">
        <Outlet />
      </main>
    </div>
  );
}
