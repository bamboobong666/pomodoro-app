import { CalendarDays } from 'lucide-react';
import { useMemo } from 'react';
import { generateHeatmapCells } from '../helper/heatmapHelper';
import { formatThaiDate } from '../helper/timeHelper';

interface ActivityHeatmapProps {
  counts: Record<string, number>;
  totalRounds: number;
  selectedDate?: string;
  onSelectDate: (dateKey?: string) => void;
}

export function ActivityHeatmap({
  counts,
  totalRounds,
  selectedDate,
  onSelectDate,
}: ActivityHeatmapProps) {
  const cells = useMemo(() => generateHeatmapCells(counts, 52), [counts]);

  return (
    <div
      className="rounded-2xl border p-6"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <CalendarDays className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
          <h2>Activity Heatmap (52 Weeks)</h2>
        </div>
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {totalRounds} rounds in the last year
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="heatmap-grid">
          {cells.map((cell) => {
            const isSelected = selectedDate === cell.dateKey;
            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                title={`${formatThaiDate(cell.dateKey)}: ${cell.count} รอบ`}
                className={`heat-cell heat-${cell.level} cursor-pointer ${
                  isSelected ? 'ring-2 ring-blue-500' : ''
                }`}
              />
            );
          })}
        </div>
      </div>

      <div
        className="mt-2.5 flex items-center justify-between text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <div>
          {selectedDate ? (
            <button
              type="button"
              onClick={() => onSelectDate(undefined)}
              className="cursor-pointer underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              แสดงทั้งหมด (กำลังกรองวันที่ {formatThaiDate(selectedDate)})
            </button>
          ) : (
            <span>คลิกที่ช่องวันเพื่อกรอง Timeline</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <span className="heat-cell heat-0 inline-block" />
          <span className="heat-cell heat-1 inline-block" />
          <span className="heat-cell heat-2 inline-block" />
          <span className="heat-cell heat-3 inline-block" />
          <span className="heat-cell heat-4 inline-block" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
