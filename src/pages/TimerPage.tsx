import { Flame } from 'lucide-react';
import { SessionTitleInput } from '../components/SessionTitleInput';
import { TimerControls } from '../components/TimerControls';
import { TimerDisplay } from '../components/TimerDisplay';
import { TimerSettingsPanel } from '../components/TimerSettingsPanel';
import { usePomodoroTimer } from '../hooks/usePomodoroTimer';
import { TimerSettings } from '../sqlite/settingsRepository';

interface TimerPageProps {
  settings: TimerSettings;
  onUpdateDurations: (
    durations: Pick<TimerSettings, 'focusMinutes' | 'breakMinutes'>
  ) => Promise<void>;
}

export function TimerPage({ settings, onUpdateDurations }: TimerPageProps) {
  const {
    mode,
    status,
    title,
    setTitle,
    secondsLeft,
    totalSeconds,
    roundsToday,
    start,
    pause,
    reset,
    switchMode,
  } = usePomodoroTimer({
    focusMinutes: settings.focusMinutes,
    breakMinutes: settings.breakMinutes,
  });

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">Focus Timer</h1>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            ตั้งชื่อกิจกรรมและเริ่มจับเวลา เมื่อครบ 1 รอบจะบันทึกลง SQLite และแจ้งเตือนผ่าน OS Notification
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--border)',
            color: 'var(--text-secondary)',
          }}
        >
          <Flame className="h-4 w-4" style={{ color: 'var(--accent-focus)' }} />
          <span>วันนี้ทำได้</span>
          <strong className="font-mono-tabular" style={{ color: 'var(--text-primary)' }}>
            {roundsToday}
          </strong>
          <span>รอบ</span>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <div
          className="flex flex-col items-center gap-5 rounded-2xl border px-6 py-8"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="inline-flex rounded-[10px] border p-1"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => switchMode('focus')}
              className="cursor-pointer rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
              style={{
                background: mode === 'focus' ? 'var(--accent-focus)' : 'transparent',
                color: mode === 'focus' ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              Focus
            </button>
            <button
              type="button"
              onClick={() => switchMode('break')}
              className="cursor-pointer rounded-lg px-5 py-2 text-[13px] font-semibold transition-colors"
              style={{
                background: mode === 'break' ? 'var(--accent-break)' : 'transparent',
                color: mode === 'break' ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              Break
            </button>
          </div>

          <SessionTitleInput
            value={title}
            onChange={setTitle}
            disabled={status === 'running'}
          />

          <TimerDisplay
            mode={mode}
            status={status}
            secondsLeft={secondsLeft}
            totalSeconds={totalSeconds}
          />

          <TimerControls
            mode={mode}
            status={status}
            onStart={start}
            onPause={pause}
            onReset={reset}
          />
        </div>

        <TimerSettingsPanel
          key={`${settings.focusMinutes}-${settings.breakMinutes}`}
          focusMinutes={settings.focusMinutes}
          breakMinutes={settings.breakMinutes}
          onSave={onUpdateDurations}
        />
      </div>
    </div>
  );
}
