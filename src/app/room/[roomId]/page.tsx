"use client";

import { useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { subscribeToRoom, startGame } from "@/services/roomService";
import { useGameStore } from "@/store/gameStore";
import PlayerCard from "@/components/PlayerCard";

export default function LobbyPage() {
  const params   = useParams();
  const router   = useRouter();
  const roomId   = params.roomId as string;

  const { room, playerId, setRoom, isHost } = useGameStore();

  // Subscribe to room updates
  useEffect(() => {
    if (!roomId) return;
    const unsub = subscribeToRoom(roomId, (updatedRoom) => {
      if (!updatedRoom) { toast.error("Room not found!"); router.push("/"); return; }
      setRoom(updatedRoom);

      // Navigate to game when started
      if (updatedRoom.phase === "countdown" || updatedRoom.phase === "question") {
        router.push(`/room/${roomId}/game`);
      }
    });
    return unsub;
  }, [roomId, router, setRoom]);

  const handleCopyCode = useCallback(() => {
    navigator.clipboard.writeText(roomId);
    toast.success("Room code copied!");
  }, [roomId]);

  const handleStartGame = useCallback(async () => {
    if (!room) return;
    const playerCount = Object.keys(room.players || {}).length;
    if (playerCount < 1) { toast.error("Need at least 1 player!"); return; }
    try {
      await startGame(roomId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to start game";
      toast.error(msg);
    }
  }, [room, roomId]);

  if (!room) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center space-y-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="text-5xl mx-auto w-fit"
          >
            🏏
          </motion.div>
          <p className="font-rajdhani font-semibold text-white/60">Loading room...</p>
        </div>
      </div>
    );
  }

  const players     = Object.values(room.players || {});
  const playerCount = players.length;
  const maxPlayers  = room.settings.maxPlayers;
  const hostIsMe    = isHost();

  return (
    <main className="min-h-dvh px-4 py-8 max-w-lg mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="badge badge-green">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            LOBBY
          </span>
          <span className="badge badge-gold">{playerCount}/{maxPlayers} Players</span>
        </div>
        <h1 className="font-rajdhani font-bold text-3xl text-white">
          Battle Room
        </h1>
      </motion.div>

      {/* Room Code Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="card-gold p-5 text-center mb-6"
      >
        <p className="font-rajdhani font-semibold text-xs uppercase tracking-widest text-white/40 mb-2">
          Room Code — Share with friends
        </p>
        <div
          className="font-rajdhani font-bold text-5xl text-brand-gold tracking-widest mb-4 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={handleCopyCode}
          title="Click to copy"
        >
          {roomId}
        </div>
        <button
          onClick={handleCopyCode}
          className="btn btn-outline btn-sm"
        >
          📋 Copy Code
        </button>
      </motion.div>

      {/* Players List */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-rajdhani font-bold text-sm uppercase tracking-wider text-white/50">
            Players Joined
          </h2>
          <span className="font-rajdhani font-semibold text-sm text-white/40">
            {playerCount} / {maxPlayers}
          </span>
        </div>

        <div className="space-y-2">
          <AnimatePresence>
            {players.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                isCurrentPlayer={player.id === playerId}
              />
            ))}
          </AnimatePresence>

          {/* Empty slots */}
          {Array.from({ length: Math.max(0, Math.min(4, maxPlayers - playerCount)) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="card p-4 flex items-center gap-3 opacity-30"
            >
              <span className="text-2xl">👤</span>
              <span className="font-inter text-sm text-white/40">Waiting for player...</span>
            </div>
          ))}
        </div>
      </div>

      {/* Game Settings */}
      <div className="card p-4 mb-6">
        <h3 className="font-rajdhani font-bold text-sm uppercase tracking-wider text-white/40 mb-3">
          Game Settings
        </h3>
        <div className="grid grid-cols-4 gap-3 text-center">
          {[
            { label: "Questions", value: room.settings.totalQuestions, icon: "❓" },
            { label: "Timer", value: `${room.settings.timePerQuestion}s`, icon: "⏱️" },
            { label: "Difficulty", value: (room.settings.difficulty || "mixed").toUpperCase(), icon: room.settings.difficulty === "easy" ? "🟢" : room.settings.difficulty === "hard" ? "🔴" : room.settings.difficulty === "medium" ? "🟡" : "🔥" },
            { label: "Max Players", value: room.settings.maxPlayers, icon: "👥" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="font-rajdhani font-bold text-lg text-brand-gold">{s.value}</div>
              <div className="font-inter text-xs text-white/30">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Start Game Button */}
      {hostIsMe ? (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleStartGame}
          className="btn btn-gold btn-lg w-full animate-pulse-gold"
        >
          ⚡ Start Battle
        </motion.button>
      ) : (
        <div className="text-center py-4">
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <p className="font-rajdhani font-semibold text-white/50">
              ⏳ Waiting for host to start...
            </p>
          </motion.div>
        </div>
      )}
    </main>
  );
}
