import { Calendar, Clock, Flame, Trophy } from 'lucide-react';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { ContributionTimeline } from '../components/ContributionTimeline';
import { formatMinutesToHours } from '../helper/timeHelper';
import { useActivityData } from '../hooks/useActivityData';

export function ActivityPage() {
  const { counts, timeline, stats, selectedDate, selectDate, loading } =
    useActivityData();
  const currentYear = new Date().getFullYear();

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Activity &amp; Contributions
          </h1>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            ติดตามความสม่ำเสมอด้วย Activity Heatmap และ Contribution Timeline สไตล์ GitHub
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
          <Calendar className="h-3.5 w-3.5" />
          <span>ปี {currentYear}</span>
        </div>
      </header>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className="rounded-xl border px-5 py-4"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Total Completed Rounds</span>
          </div>
          <div className="font-mono-tabular mt-1.5 text-[26px] font-bold">
            {stats.totalRounds} รอบ
          </div>
        </div>

        <div
          className="rounded-xl border px-5 py-4"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Total Focus Time</span>
          </div>
          <div className="font-mono-tabular mt-1.5 text-[26px] font-bold">
            {formatMinutesToHours(stats.totalFocusMinutes)}
          </div>
        </div>

        <div
          className="rounded-xl border px-5 py-4"
          style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Flame className="h-3.5 w-3.5" style={{ color: 'var(--accent-focus)' }} />
            <span>Current Streak</span>
          </div>
          <div className="font-mono-tabular mt-1.5 text-[26px] font-bold">
            {stats.currentStreak} วัน
          </div>
        </div>
      </div>

      <ActivityHeatmap
        counts={counts}
        totalRounds={stats.totalRounds}
        selectedDate={selectedDate}
        onSelectDate={selectDate}
      />

      <ContributionTimeline sessions={timeline} loading={loading} />
    </div>
  );
}
