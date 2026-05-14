"use client";

/**
 * Custom hook for the game timer.
 * Polls every 200ms and updates timerProgress in the store.
 */

import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/gameStore";
import { getTimerProgress } from "@/lib/scoring";

export function useGameTimer(
  startTime: number | null,
  timeLimit: number,
  onExpire: () => void
) {
  const setTimerProgress = useGameStore((s) => s.setTimerProgress);
  const expired = useRef(false);

  useEffect(() => {
    if (!startTime) return;
    expired.current = false;

    const tick = () => {
      const progress = getTimerProgress(startTime, timeLimit);
      setTimerProgress(progress);

      if (progress <= 0 && !expired.current) {
        expired.current = true;
        onExpire();
      }
    };

    tick(); // run immediately
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [startTime, timeLimit, onExpire, setTimerProgress]);
}
