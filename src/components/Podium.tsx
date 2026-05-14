"use client";

import { motion } from "framer-motion";
import { Player } from "@/types";
import { sortLeaderboard } from "@/lib/scoring";
import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";

interface PodiumProps {
  players: Record<string, Player>;
  currentPlayerId: string | null;
}

export default function Podium({ players, currentPlayerId }: PodiumProps) {
  const sorted  = sortLeaderboard(Object.values(players));
  const fired   = useRef(false);

  // Fire confetti once on mount
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const duration = 3000;
    const end      = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#f5a623", "#fbbf24", "#ffffff", "#e63946"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#f5a623", "#fbbf24", "#ffffff", "#22c55e"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const podiumOrder = [sorted[1], sorted[0], sorted[2]].filter(Boolean);
  const podiumInfo  = [
    { height: "h-24", rank: 2, medal: "🥈", label: "2nd", color: "#9ca3af" },
    { height: "h-36", rank: 1, medal: "🥇", label: "1st", color: "#f5a623" },
    { height: "h-16", rank: 3, medal: "🥉", label: "3rd", color: "#cd7f32" },
  ];

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Podium visual */}
      <div className="flex items-end justify-center gap-3 mb-8">
        {podiumOrder.map((player, i) => {
          if (!player) return <div key={i} className="w-28" />;
          const info    = podiumInfo[i];
          const isMe    = player.id === currentPlayerId;

          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2, duration: 0.5 }}
              className="flex flex-col items-center gap-2"
            >
              {/* Crown / medal */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                className="text-3xl"
              >
                {info.medal}
              </motion.div>

              {/* Avatar + Name */}
              <div
                className={`flex flex-col items-center p-2 rounded-xl ${
                  isMe ? "ring-2 ring-brand-gold" : ""
                }`}
              >
                <span className="text-3xl">{player.avatar}</span>
                <span
                  className="font-rajdhani font-bold text-sm mt-1 text-center leading-tight"
                  style={{ color: info.color, maxWidth: "80px" }}
                >
                  {player.name}
                </span>
                <span className="font-rajdhani font-bold text-lg text-white">
                  {player.score.toLocaleString()}
                </span>
              </div>

              {/* Podium block */}
              <div
                className={`w-24 ${info.height} rounded-t-xl flex items-center justify-center font-rajdhani font-bold text-2xl`}
                style={{
                  background: `linear-gradient(180deg, ${info.color}40, ${info.color}15)`,
                  border: `1px solid ${info.color}40`,
                }}
              >
                {info.rank}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full rankings */}
      <div className="card p-4 space-y-2">
        <h3 className="font-rajdhani font-bold text-sm text-white/40 uppercase tracking-wider mb-3 px-2">
          Full Rankings
        </h3>
        {sorted.map((player, idx) => (
          <div
            key={player.id}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl ${
              player.id === currentPlayerId
                ? "bg-brand-gold/10 border border-brand-gold/20"
                : "hover:bg-white/5"
            }`}
          >
            <span className="w-6 font-rajdhani font-bold text-white/50 text-center">
              {idx + 1}
            </span>
            <span className="text-xl">{player.avatar}</span>
            <span className="flex-1 font-inter font-medium text-sm text-white">
              {player.name}
              {player.id === currentPlayerId && (
                <span className="ml-1.5 text-xs text-white/40">(you)</span>
              )}
            </span>
            <span className="text-xs text-white/40">
              {Math.round((player.totalCorrect / Math.max(player.totalAnswered, 1)) * 100)}% acc
            </span>
            <span className="font-rajdhani font-bold text-white">
              {player.score.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
