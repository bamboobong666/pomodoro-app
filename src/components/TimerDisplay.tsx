import { formatSeconds } from '../helper/timeHelper';
import { TimerStatus } from '../hooks/usePomodoroTimer';
import { TimerMode } from '../sqlite/sessionRepository';

interface TimerDisplayProps {
  mode: TimerMode;
  status: TimerStatus;
  secondsLeft: number;
  totalSeconds: number;
}

const RADIUS = 104;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getStatusLabel(status: TimerStatus, mode: TimerMode): string {
  const modeLabel = mode.toUpperCase();
  switch (status) {
    case 'idle':
      return `READY • ${modeLabel}`;
    case 'running':
      return `RUNNING • ${modeLabel}`;
    case 'paused':
      return `PAUSED • ${modeLabel}`;
    case 'completed':
      return 'COMPLETED!';
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function TimerDisplay({
  mode,
  status,
  secondsLeft,
  totalSeconds,
}: TimerDisplayProps) {
  const safeTotal = Math.max(1, totalSeconds);
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / safeTotal));
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const strokeColor = mode === 'focus' ? 'var(--accent-focus)' : 'var(--accent-break)';
  const statusLabel = getStatusLabel(status, mode);

  return (
    <div className="relative grid h-60 w-60 place-items-center">
      <svg width="240" height="240" viewBox="0 0 240 240" className="-rotate-90">
        <circle
          cx="120"
          cy="120"
          r={RADIUS}
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth="10"
        />
        <circle
          cx="120"
          cy="120"
          r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.2s ease' }}
        />
      </svg>

      <div className="absolute text-center">
        <div className="font-mono-tabular text-5xl font-bold tracking-tight">
          {formatSeconds(secondsLeft)}
        </div>
        <div
          className="mt-1.5 text-xs font-semibold uppercase tracking-widest"
          style={{ color: 'var(--text-secondary)' }}
        >
          {statusLabel}
        </div>
      </div>
    </div>
  );
}
