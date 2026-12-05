import { Check, Save, Settings } from 'lucide-react';
import { FormEvent, useState } from 'react';
import type { TimerSettings } from '../sqlite/settingsRepository';

type TimerDurations = Pick<TimerSettings, 'focusMinutes' | 'breakMinutes'>;

interface TimerSettingsPanelProps {
  focusMinutes: number;
  breakMinutes: number;
  onSave: (durations: TimerDurations) => Promise<void>;
}

export function TimerSettingsPanel({
  focusMinutes,
  breakMinutes,
  onSave,
}: TimerSettingsPanelProps) {
  const [focusInput, setFocusInput] = useState(String(focusMinutes));
  const [breakInput, setBreakInput] = useState(String(breakMinutes));
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextFocus = Math.max(1, parseInt(focusInput || '25', 10));
    const nextBreak = Math.max(1, parseInt(breakInput || '10', 10));
    await onSave({ focusMinutes: nextFocus, breakMinutes: nextBreak });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border p-6"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4 flex items-center gap-2 text-[15px] font-semibold">
        <Settings className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
        <h2>Timer Settings (SQLite)</h2>
      </div>

      <div className="mb-3.5">
        <label
          htmlFor="focus-minutes"
          className="mb-1.5 block text-xs font-semibold"
          style={{ color: 'var(--text-secondary)' }}
        >
          Focus Duration (นาที)
        </label>
        <input
          id="focus-minutes"
          type="number"
          min={1}
          max={180}
          value={focusInput}
          onChange={(e) => setFocusInput(e.target.value)}
          className="font-mono-tabular w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            background: 'var(--bg-input)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="break-minutes"
          className="mb-1.5 block text-xs font-semibold"
          style={{ color: 'var(--text-secondary)' }}
        >
          Break Duration (นาที)
        </label>
        <input
          id="break-minutes"
          type="number"
          min={1}
          max={60}
          value={breakInput}
          onChange={(e) => setBreakInput(e.target.value)}
          className="font-mono-tabular w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            background: 'var(--bg-input)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      <button
        type="submit"
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors"
        style={{
          background: 'var(--bg-subtle)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
      >
        {saved ? <Check className="h-4 w-4" style={{ color: 'var(--accent-break)' }} /> : <Save className="h-4 w-4" />}
        <span>{saved ? 'บันทึกเรียบร้อย' : 'บันทึกค่าเวลา'}</span>
      </button>

      <ul
        className="mt-3.5 space-y-1 text-xs leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        <li>• Default ตอนเปิดแอปครั้งแรก: Focus 25 นาที / Break 10 นาที</li>
        <li>• กด Reset หรือหยุดกลางคันก่อนครบเวลาจะไม่นับเป็น 1 รอบ</li>
        <li>• แจ้งเตือนด้วย Windows / macOS Push Notification เมื่อครบเวลา</li>
      </ul>
    </form>
  );
}
