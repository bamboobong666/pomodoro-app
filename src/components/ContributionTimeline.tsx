import { CheckCircle2, Clock, GitCommitHorizontal } from 'lucide-react';
import { useMemo } from 'react';
import { formatThaiDate, formatTimeHHMM } from '../helper/timeHelper';
import { PomodoroSession } from '../sqlite/sessionRepository';

interface ContributionTimelineProps {
  sessions: PomodoroSession[];
  loading: boolean;
}

export function ContributionTimeline({
  sessions,
  loading,
}: ContributionTimelineProps) {
  const grouped = useMemo(() => {
    const map = new Map<string, PomodoroSession[]>();
    for (const session of sessions) {
      const list = map.get(session.dateKey) ?? [];
      list.push(session);
      map.set(session.dateKey, list);
    }
    return Array.from(map.entries());
  }, [sessions]);

  return (
    <div
      className="mt-5 rounded-2xl border p-6"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4 flex items-center gap-2 text-[15px] font-semibold">
        <GitCommitHorizontal className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
        <h2>Contribution Activity Timeline</h2>
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          กำลังโหลดประวัติ...
        </p>
      ) : grouped.length === 0 ? (
        <p className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          ยังไม่มีประวัติรอบที่ทำสำเร็จ เริ่มจับเวลา Focus ให้ครบ 1 รอบเพื่อบันทึกข้อมูลแรกของคุณ
        </p>
      ) : (
        <div className="space-y-5">
          {grouped.map(([dateKey, items]) => {
            const totalRounds = items.reduce((sum, item) => sum + item.completedRounds, 0);
            return (
              <div key={dateKey}>
                <div
                  className="mb-2.5 text-[13px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {formatThaiDate(dateKey)} — {totalRounds} รอบ
                </div>

                <div className="space-y-2 border-l-2 pl-4 ml-2" style={{ borderColor: 'var(--border)' }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg px-4 py-3"
                      style={{ background: 'var(--bg-subtle)' }}
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: 'var(--accent-break)' }}
                        />
                        <div>
                          <div className="text-sm font-semibold">{item.title}</div>
                          <div className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            Focus {item.durationMinutes} นาที • นับเป็น {item.completedRounds} รอบ
                          </div>
                        </div>
                      </div>
                      <div
                        className="font-mono-tabular flex items-center gap-1 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatTimeHHMM(item.completedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
