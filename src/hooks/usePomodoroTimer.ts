import { useCallback, useEffect, useRef, useState } from 'react';
import { notifyTimerCompleted } from '../helper/notificationHelper';
import {
  getTodayCompletedRounds,
  recordCompletedSession,
  TimerMode,
} from '../sqlite/sessionRepository';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

interface UsePomodoroTimerOptions {
  focusMinutes: number;
  breakMinutes: number;
}

export function usePomodoroTimer({
  focusMinutes,
  breakMinutes,
}: UsePomodoroTimerOptions) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [title, setTitle] = useState<string>('อ่านหนังสือ');
  const [secondsLeft, setSecondsLeft] = useState<number>(focusMinutes * 60);
  const [roundsToday, setRoundsToday] = useState<number>(0);

  const endTimeRef = useRef<number | null>(null);
  const titleRef = useRef<string>(title);
  titleRef.current = title;

  const totalSeconds = (mode === 'focus' ? focusMinutes : breakMinutes) * 60;

  useEffect(() => {
    getTodayCompletedRounds()
      .then(setRoundsToday)
      .catch(() => setRoundsToday(0));
  }, []);

  // Sync remaining time when settings change while idle
  useEffect(() => {
    if (status === 'idle' || status === 'completed') {
      setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60);
    }
  }, [focusMinutes, breakMinutes, mode, status]);

  const handleComplete = useCallback(
    async (completedMode: TimerMode, durationMinutes: number) => {
      setStatus('completed');
      setSecondsLeft(0);
      endTimeRef.current = null;

      if (completedMode === 'focus') {
        const sessionTitle = titleRef.current.trim() || 'Untitled Focus';
        await recordCompletedSession({
          title: sessionTitle,
          mode: 'focus',
          durationMinutes,
        });
        const updatedRounds = await getTodayCompletedRounds();
        setRoundsToday(updatedRounds);
        await notifyTimerCompleted(
          'Focus Session Complete!',
          `จบ "${sessionTitle}" ครบ ${durationMinutes} นาที (นับเป็น 1 รอบ)`
        );
      } else {
        await notifyTimerCompleted(
          'Break Complete!',
          `พักครบ ${durationMinutes} นาทีแล้ว พร้อมกลับมา Focus ต่อได้เลย`
        );
      }
    },
    []
  );

  useEffect(() => {
    if (status !== 'running') return;

    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const interval = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const remaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        window.clearInterval(interval);
        const duration = mode === 'focus' ? focusMinutes : breakMinutes;
        void handleComplete(mode, duration);
      } else {
        setSecondsLeft(remaining);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [status, mode, focusMinutes, breakMinutes, handleComplete, secondsLeft]);

  const start = useCallback(() => {
    if (status === 'completed' || secondsLeft <= 0) {
      const fresh = (mode === 'focus' ? focusMinutes : breakMinutes) * 60;
      setSecondsLeft(fresh);
      endTimeRef.current = Date.now() + fresh * 1000;
    } else {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }
    setStatus('running');
  }, [status, secondsLeft, mode, focusMinutes, breakMinutes]);

  const pause = useCallback(() => {
    endTimeRef.current = null;
    setStatus('paused');
  }, []);

  // Reset never counts as a completed round
  const reset = useCallback(() => {
    endTimeRef.current = null;
    setStatus('idle');
    setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60);
  }, [mode, focusMinutes, breakMinutes]);

  const switchMode = useCallback(
    (nextMode: TimerMode) => {
      endTimeRef.current = null;
      setMode(nextMode);
      setStatus('idle');
      setSecondsLeft((nextMode === 'focus' ? focusMinutes : breakMinutes) * 60);
    },
    [focusMinutes, breakMinutes]
  );

  return {
    mode,
    status,
    title,
    setTitle,
    secondsLeft,
    totalSeconds,
    roundsToday,
    start,
    pause,
    reset,
    switchMode,
  };
}
