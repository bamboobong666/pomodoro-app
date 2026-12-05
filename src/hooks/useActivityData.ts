import { useCallback, useEffect, useState } from 'react';
import {
  ActivityStats,
  getActivityStats,
  getContributionTimeline,
  getHeatmapCounts,
  PomodoroSession,
} from '../sqlite/sessionRepository';

export function useActivityData() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [timeline, setTimeline] = useState<PomodoroSession[]>([]);
  const [stats, setStats] = useState<ActivityStats>({
    totalRounds: 0,
    totalFocusMinutes: 0,
    currentStreak: 0,
  });
  const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (dateFilter?: string) => {
    setLoading(true);
    try {
      const [heatmapCounts, sessions, activityStats] = await Promise.all([
        getHeatmapCounts(),
        getContributionTimeline(dateFilter),
        getActivityStats(),
      ]);
      setCounts(heatmapCounts);
      setTimeline(sessions);
      setStats(activityStats);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh(selectedDate);
  }, [refresh, selectedDate]);

  const selectDate = useCallback((dateKey?: string) => {
    setSelectedDate((prev) => (prev === dateKey ? undefined : dateKey));
  }, []);

  return {
    counts,
    timeline,
    stats,
    selectedDate,
    selectDate,
    loading,
    refresh,
  };
}
