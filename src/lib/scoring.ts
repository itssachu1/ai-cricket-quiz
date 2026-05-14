import { ScoreBreakdown } from "@/types";

const BASE_POINTS = 100;
const SPEED_BONUS_FAST = 50;    // < 5 seconds
const SPEED_BONUS_MEDIUM = 30;  // < 10 seconds
const SPEED_BONUS_SLOW = 10;    // < 15 seconds

/**
 * Calculate score for a correct answer.
 * @param timeMs    - time taken in milliseconds
 * @param streak    - current streak count (before this answer)
 * @param timeLimit - question time limit in seconds
 */
export function calculateScore(
  timeMs: number,
  streak: number,
  timeLimit: number = 15
): ScoreBreakdown {
  const timeSec = timeMs / 1000;
  const limitSec = timeLimit;

  // Speed bonus
  let speedBonus = 0;
  if (timeSec < limitSec * 0.33) speedBonus = SPEED_BONUS_FAST;
  else if (timeSec < limitSec * 0.66) speedBonus = SPEED_BONUS_MEDIUM;
  else if (timeSec < limitSec) speedBonus = SPEED_BONUS_SLOW;

  // Streak multiplier (kicks in at streak ≥ 2)
  let streakMultiplier = 1;
  if (streak >= 4) streakMultiplier = 2.5;
  else if (streak >= 3) streakMultiplier = 2.0;
  else if (streak >= 2) streakMultiplier = 1.5;

  const total = Math.round((BASE_POINTS + speedBonus) * streakMultiplier);

  return { base: BASE_POINTS, speedBonus, streakMultiplier, total };
}

/**
 * Compute a percentage-based time remaining value for the timer ring.
 */
export function getTimerProgress(startTime: number, timeLimit: number): number {
  const elapsed = (Date.now() - startTime) / 1000;
  return Math.max(0, Math.min(1, 1 - elapsed / timeLimit));
}

/** Generate a random 6-character room code */
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

/** Pick a random cricket avatar emoji */
export function pickAvatar(): string {
  const avatars = ["🏏", "🦁", "🐯", "🦅", "🐬", "🦊", "🐉", "⚡", "🔥", "💎"];
  return avatars[Math.floor(Math.random() * avatars.length)];
}

/** Format milliseconds as "Xs" display string */
export function formatTime(ms: number): string {
  const sec = ms / 1000;
  return sec < 1 ? `${ms}ms` : `${sec.toFixed(1)}s`;
}

/** Compute leaderboard rank sorted by score then fastest time */
export function sortLeaderboard<T extends { score: number; fastestAnswerMs: number }>(
  players: T[]
): T[] {
  return [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.fastestAnswerMs - b.fastestAnswerMs;
  });
}
