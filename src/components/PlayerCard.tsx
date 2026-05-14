"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Player } from "@/types";
import { clsx } from "clsx";

interface PlayerCardProps {
  player: Player;
  isCurrentPlayer?: boolean;
  showScore?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function PlayerCard({
  player,
  isCurrentPlayer = false,
  showScore = false,
  size = "md",
}: PlayerCardProps) {
  const sizeClasses = {
    sm: "p-3 gap-2",
    md: "p-4 gap-3",
    lg: "p-5 gap-4",
  };

  const avatarSize = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-3xl",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={clsx(
        "card flex items-center",
        sizeClasses[size],
        isCurrentPlayer && "card-gold"
      )}
    >
      {/* Avatar */}
      <div className="relative">
        <span className={avatarSize[size]}>{player.avatar}</span>
        {/* Online indicator */}
        <span
          className={clsx(
            "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-brand-navy",
            player.isConnected ? "bg-green-500" : "bg-gray-500"
          )}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={clsx(
              "font-inter font-semibold text-sm truncate",
              isCurrentPlayer ? "text-brand-gold" : "text-white"
            )}
          >
            {player.name}
          </span>
          {player.isHost && (
            <span className="badge badge-gold text-[10px]">Host</span>
          )}
        </div>

        {/* Streak */}
        <AnimatePresence>
          {player.streak >= 2 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="streak-badge mt-1 inline-flex"
              style={{ fontSize: "11px", padding: "2px 8px" }}
            >
              🔥 {player.streak}x streak
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Score */}
      {showScore && (
        <motion.div
          key={player.score}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.3 }}
          className="text-right"
        >
          <p className="font-rajdhani font-bold text-lg text-brand-gold tabular-nums">
            {player.score.toLocaleString()}
          </p>
          <p className="text-xs text-white/40">pts</p>
        </motion.div>
      )}
    </motion.div>
  );
}
