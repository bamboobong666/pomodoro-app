import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { useTimerSettings } from './hooks/useTimerSettings';
import { ActivityPage } from './pages/ActivityPage';
import { TimerPage } from './pages/TimerPage';
import { AppLayout } from './template/AppLayout';

export function App() {
  const { settings, updateDurations, toggleTheme } = useTimerSettings();
  useTheme(settings.theme);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <AppLayout theme={settings.theme} onToggleTheme={toggleTheme} />
          }
        >
          <Route
            path="/"
            element={
              <TimerPage
                settings={settings}
                onUpdateDurations={updateDurations}
              />
            }
          />
          <Route path="/activity" element={<ActivityPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
