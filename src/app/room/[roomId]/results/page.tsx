"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { subscribeToRoom } from "@/services/roomService";
import { useGameStore } from "@/store/gameStore";
import { sortLeaderboard } from "@/lib/scoring";
import Podium from "@/components/Podium";

export default function ResultsPage() {
  const params  = useParams();
  const router  = useRouter();
  const roomId  = params.roomId as string;
  const { room, playerId, setRoom } = useGameStore();

  useEffect(() => {
    if (!roomId) return;
    const unsub = subscribeToRoom(roomId, (updated) => {
      if (updated) setRoom(updated);
    });
    return unsub;
  }, [roomId, setRoom]);

  if (!room) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-5xl"
        >
          🏆
        </motion.div>
      </div>
    );
  }

  const sorted  = sortLeaderboard(Object.values(room.players || {}));
  const winner  = sorted[0];
  const myRank  = sorted.findIndex((p) => p.id === playerId) + 1;
  const me      = sorted.find((p) => p.id === playerId);

  return (
    <main className="min-h-dvh px-4 py-8 max-w-lg mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="text-6xl mb-3">🏆</div>
        <h1 className="font-rajdhani font-bold text-4xl text-gradient-gold">
          Game Over!
        </h1>
        {winner && (
          <p className="font-inter text-sm text-white/60 mt-2">
            <span className="text-white font-semibold">{winner.name}</span>{" "}
            wins with {winner.score.toLocaleString()} points!
          </p>
        )}
      </motion.div>

      {/* My Result Card */}
      {me && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card-gold p-5 text-center mb-6"
        >
          <p className="font-rajdhani font-semibold text-xs uppercase tracking-widest text-white/40 mb-1">
            Your Result
          </p>
          <div className="flex items-center justify-center gap-6">
            <div>
              <p className="font-rajdhani font-bold text-3xl text-brand-gold">
                #{myRank}
              </p>
              <p className="font-inter text-xs text-white/40">Rank</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="font-rajdhani font-bold text-3xl text-white">
                {me.score.toLocaleString()}
              </p>
              <p className="font-inter text-xs text-white/40">Points</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="font-rajdhani font-bold text-3xl text-brand-gold">
                {Math.round((me.totalCorrect / Math.max(me.totalAnswered, 1)) * 100)}%
              </p>
              <p className="font-inter text-xs text-white/40">Accuracy</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Podium */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Podium players={room.players} currentPlayerId={playerId} />
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="flex gap-3 mt-8"
      >
        <button
          onClick={() => router.push("/")}
          className="btn btn-outline flex-1"
        >
          🏠 Home
        </button>
        <button
          onClick={() => router.push("/")}
          className="btn btn-gold flex-1"
        >
          ⚡ Play Again
        </button>
      </motion.div>

      {/* Fun cricket quote */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-center mt-8 text-white/30 text-xs font-inter italic"
      >
        "Cricket is a game of glorious uncertainties." — C.L.R. James
      </motion.div>
    </main>
  );
}
