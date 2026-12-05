import { describe, expect, it } from 'vitest';
import { toLocalDateKey } from '../helper/timeHelper';
import { calculateStreak } from './sessionRepository';

function dateKeyDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return toLocalDateKey(date);
}

describe('sessionRepository', () => {
  describe('calculateStreak', () => {
    it('returns 0 when there are no completed rounds', () => {
      expect(calculateStreak({})).toBe(0);
    });

    it('counts consecutive days including today', () => {
      const counts: Record<string, number> = {
        [dateKeyDaysAgo(0)]: 2,
        [dateKeyDaysAgo(1)]: 1,
        [dateKeyDaysAgo(2)]: 3,
      };
      expect(calculateStreak(counts)).toBe(3);
    });

    it('counts consecutive days starting from yesterday when today has 0 rounds', () => {
      const counts: Record<string, number> = {
        [dateKeyDaysAgo(1)]: 1,
        [dateKeyDaysAgo(2)]: 2,
      };
      expect(calculateStreak(counts)).toBe(2);
    });

    it('stops counting at the first gap day', () => {
      const counts: Record<string, number> = {
        [dateKeyDaysAgo(0)]: 1,
        [dateKeyDaysAgo(2)]: 4,
      };
      expect(calculateStreak(counts)).toBe(1);
    });
  });
});
