import { describe, expect, it } from 'vitest';
import { generateHeatmapCells, getHeatmapLevel } from './heatmapHelper';
import { getTodayDateKey } from './timeHelper';

describe('heatmapHelper', () => {
  describe('getHeatmapLevel', () => {
    it('maps round counts to GitHub-style intensity levels 0-4', () => {
      expect(getHeatmapLevel(0)).toBe(0);
      expect(getHeatmapLevel(-1)).toBe(0);
      expect(getHeatmapLevel(1)).toBe(1);
      expect(getHeatmapLevel(2)).toBe(2);
      expect(getHeatmapLevel(3)).toBe(2);
      expect(getHeatmapLevel(4)).toBe(3);
      expect(getHeatmapLevel(5)).toBe(3);
      expect(getHeatmapLevel(6)).toBe(4);
      expect(getHeatmapLevel(12)).toBe(4);
    });
  });

  describe('generateHeatmapCells', () => {
    it('generates weeks * 7 cells ending today', () => {
      const todayKey = getTodayDateKey();
      const cells = generateHeatmapCells({ [todayKey]: 4 }, 4);

      expect(cells).toHaveLength(28);
      const lastCell = cells[cells.length - 1];
      expect(lastCell).toEqual({
        dateKey: todayKey,
        count: 4,
        level: 3,
      });
    });

    it('defaults missing days to count 0 and level 0', () => {
      const cells = generateHeatmapCells({}, 2);
      expect(cells).toHaveLength(14);
      expect(cells.every((cell) => cell.count === 0 && cell.level === 0)).toBe(true);
    });
  });
});
