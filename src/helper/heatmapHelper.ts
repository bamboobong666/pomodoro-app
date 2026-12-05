import { toLocalDateKey } from './timeHelper';

export interface HeatmapCell {
  dateKey: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export function getHeatmapLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

export function generateHeatmapCells(
  counts: Record<string, number>,
  weeks = 52
): HeatmapCell[] {
  const totalDays = weeks * 7;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(today);
  start.setDate(today.getDate() - (totalDays - 1));

  const cells: HeatmapCell[] = [];
  for (let i = 0; i < totalDays; i++) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    const dateKey = toLocalDateKey(current);
    const count = counts[dateKey] ?? 0;
    cells.push({
      dateKey,
      count,
      level: getHeatmapLevel(count),
    });
  }
  return cells;
}
