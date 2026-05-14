"use client";

import { motion } from "framer-motion";
import { Player } from "@/types";
import { sortLeaderboard } from "@/lib/scoring";
import { clsx } from "clsx";

interface LiveLeaderboardProps {
  players: Record<string, Player>;
  currentPlayerId: string | null;
  compact?: boolean;
}

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

export default function LiveLeaderboard({
  players,
  currentPlayerId,
  compact = false,
}: LiveLeaderboardProps) {
  const sorted = sortLeaderboard(Object.values(players));

  return (
    <div className="w-full space-y-2">
      {sorted.map((player, idx) => {
        const isMe    = player.id === currentPlayerId;
        const rankCls = idx === 0 ? "rank-1" : idx === 1 ? "rank-2" : idx === 2 ? "rank-3" : "";

        return (
          <motion.div
            key={player.id}
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={clsx(
              "leaderboard-row",
              rankCls,
              isMe && "ring-1 ring-brand-gold/50"
            )}
          >
            {/* Rank */}
            <span className="w-8 text-center font-rajdhani font-bold text-lg">
              {idx < 3 ? RANK_MEDALS[idx] : `#${idx + 1}`}
            </span>

            {/* Avatar */}
            <span className="text-2xl">{player.avatar}</span>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    "font-inter font-semibold text-sm truncate",
                    isMe ? "text-brand-gold" : "text-white"
                  )}
                >
                  {player.name}
                  {isMe && (
                    <span className="ml-1.5 text-xs text-white/40">(you)</span>
                  )}
                </span>
                {player.streak >= 2 && (
                  <span className="streak-badge text-xs">
                    🔥 {player.streak}×
                  </span>
                )}
              </div>
              {!compact && (
                <span className="text-xs text-white/40">
                  {player.totalCorrect}/{player.totalAnswered} correct
                </span>
              )}
            </div>

            {/* Score */}
            <motion.span
              key={player.score}
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 0.3 }}
              className={clsx(
                "font-rajdhani font-bold text-lg tabular-nums",
                idx === 0 ? "text-brand-gold" : "text-white"
              )}
            >
              {player.score.toLocaleString()}
            </motion.span>
          </motion.div>
        );
      })}
    </div>
  );
}
