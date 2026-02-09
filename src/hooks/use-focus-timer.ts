import { useState, useEffect, useCallback, useRef } from "react";

export type TimerStatus = "idle" | "running" | "paused" | "break" | "completed";

const WORK_DURATION = 25 * 60; // 25 minutes
const BREAK_DURATION = 5 * 60; // 5 minutes
const BONUS_POINTS = 15;

export function useFocusTimer() {
  const [timeLeft, setTimeLeft] = useState(WORK_DURATION);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [sessionsCompleted, setSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (status === "running" || status === "break") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            if (status === "running") {
              setSessions((s) => s + 1);
              setStatus("completed");
              return 0;
            } else {
              // Break finished
              setStatus("idle");
              return WORK_DURATION;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }

    return clearTimer;
  }, [status, clearTimer]);

  const start = useCallback(() => {
    if (status === "idle" || status === "completed") {
      setTimeLeft(WORK_DURATION);
    }
    setStatus("running");
  }, [status]);

  const pause = useCallback(() => {
    if (status === "running") setStatus("paused");
  }, [status]);

  const resume = useCallback(() => {
    if (status === "paused") setStatus("running");
  }, [status]);

  const startBreak = useCallback(() => {
    setTimeLeft(BREAK_DURATION);
    setStatus("break");
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setTimeLeft(WORK_DURATION);
    setStatus("idle");
  }, [clearTimer]);

  const formatTime = useCallback((seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }, []);

  const progress = status === "break"
    ? ((BREAK_DURATION - timeLeft) / BREAK_DURATION) * 100
    : ((WORK_DURATION - timeLeft) / WORK_DURATION) * 100;

  return {
    timeLeft,
    formattedTime: formatTime(timeLeft),
    status,
    progress,
    sessionsCompleted,
    bonusPoints: BONUS_POINTS,
    start,
    pause,
    resume,
    startBreak,
    reset,
  };
}
