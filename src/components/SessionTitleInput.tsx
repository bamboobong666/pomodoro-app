import { Tag } from 'lucide-react';

interface SessionTitleInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function SessionTitleInput({
  value,
  onChange,
  disabled,
}: SessionTitleInputProps) {
  return (
    <div className="relative w-full max-w-[340px]">
      <Tag
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
        style={{ color: 'var(--text-muted)' }}
      />
      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ตั้งชื่อการจับเวลา เช่น อ่านหนังสือ..."
        className="w-full rounded-lg border py-2.5 pl-9 pr-3.5 text-center text-sm outline-none transition-colors disabled:opacity-60"
        style={{
          background: 'var(--bg-input)',
          borderColor: 'var(--border)',
          color: 'var(--text-primary)',
        }}
      />
    </div>
  );
}
