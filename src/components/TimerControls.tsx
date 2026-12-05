import { Pause, Play, RotateCcw } from 'lucide-react';
import { TimerStatus } from '../hooks/usePomodoroTimer';
import { TimerMode } from '../sqlite/sessionRepository';

interface TimerControlsProps {
  mode: TimerMode;
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function TimerControls({
  mode,
  status,
  onStart,
  onPause,
  onReset,
}: TimerControlsProps) {
  const isRunning = status === 'running';
  const primaryBg = mode === 'focus' ? 'var(--accent-focus)' : 'var(--accent-break)';

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={isRunning ? onPause : onStart}
        className="flex min-w-[136px] cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
        style={{ background: primaryBg }}
      >
        {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        <span>{isRunning ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'}</span>
      </button>

      <button
        type="button"
        onClick={onReset}
        className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors"
        style={{
          background: 'var(--bg-subtle)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
      >
        <RotateCcw className="h-4 w-4" />
        <span>Reset</span>
      </button>
    </div>
  );
}
