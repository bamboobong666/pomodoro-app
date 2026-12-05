import { describe, expect, it } from 'vitest';
import {
  formatMinutesToHours,
  formatSeconds,
  toLocalDateKey,
} from './timeHelper';

describe('timeHelper', () => {
  describe('formatSeconds', () => {
    it('formats minutes and seconds with zero padding', () => {
      expect(formatSeconds(1500)).toBe('25:00');
      expect(formatSeconds(65)).toBe('01:05');
      expect(formatSeconds(9)).toBe('00:09');
    });

    it('clamps negative values to 00:00', () => {
      expect(formatSeconds(-10)).toBe('00:00');
      expect(formatSeconds(0)).toBe('00:00');
    });
  });

  describe('toLocalDateKey', () => {
    it('formats local date as YYYY-MM-DD', () => {
      const date = new Date(2026, 11, 5, 23, 59, 0);
      expect(toLocalDateKey(date)).toBe('2026-12-05');
    });

    it('pads single-digit months and days', () => {
      const date = new Date(2026, 0, 7);
      expect(toLocalDateKey(date)).toBe('2026-01-07');
    });
  });

  describe('formatMinutesToHours', () => {
    it('formats minutes under an hour', () => {
      expect(formatMinutesToHours(45)).toBe('45m');
      expect(formatMinutesToHours(0)).toBe('0m');
    });

    it('formats hours and remaining minutes', () => {
      expect(formatMinutesToHours(60)).toBe('1h 0m');
      expect(formatMinutesToHours(145)).toBe('2h 25m');
    });
  });
});
