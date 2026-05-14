"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { createRoom, joinRoom } from "@/services/roomService";
import { useGameStore } from "@/store/gameStore";
import { GameSettings } from "@/types";

type Tab = "create" | "join";
type Difficulty = "easy" | "medium" | "hard" | "mixed";

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string; emoji: string; color: string }[] = [
  { value: "easy",   label: "Easy",   emoji: "🟢", color: "#22c55e" },
  { value: "medium", label: "Medium", emoji: "🟡", color: "#f5a623" },
  { value: "hard",   label: "Hard",   emoji: "🔴", color: "#e63946" },
  { value: "mixed",  label: "Mixed",  emoji: "🔥", color: "#7c3aed" },
];

// ─── Floating Cricket Particles ───────────────────────────────────────────────
const PARTICLES = ["🏏", "🏏", "⚡", "🔥", "🏆", "⭐", "🎯", "💥"];

function FloatingParticle({ emoji, delay, x, y }: { emoji: string; delay: number; x: number; y: number }) {
  return (
    <motion.div
      className="absolute text-2xl pointer-events-none select-none opacity-20"
      style={{ left: `${x}%`, top: `${y}%` }}
      animate={{ y: [0, -30, 0], rotate: [0, 15, -15, 0], opacity: [0.15, 0.3, 0.15] }}
      transition={{ duration: 4 + delay, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      {emoji}
    </motion.div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { setPlayer, setRoomId } = useGameStore();

  const [tab, setTab] = useState<Tab>("create");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("mixed");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getSettings = (): GameSettings => ({
    totalQuestions: 10,
    timePerQuestion: difficulty === "easy" ? 20 : difficulty === "hard" ? 10 : 15,
    maxPlayers: 8,
    difficulty,
  });

  const handleCreate = useCallback(async () => {
    if (!name.trim()) { toast.error("Enter your name first!"); return; }
    setIsSubmitting(true);
    try {
      const { roomId, playerId } = await createRoom(name.trim(), getSettings());
      setPlayer(playerId, name.trim());
      setRoomId(roomId);
      toast.success(`Room created! Code: ${roomId}`);
      router.push(`/room/${roomId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create room";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [name, difficulty, router, setPlayer, setRoomId]);

  const handleJoin = useCallback(async () => {
    if (!name.trim()) { toast.error("Enter your name first!"); return; }
    if (!roomCode.trim()) { toast.error("Enter the room code!"); return; }
    setIsSubmitting(true);
    try {
      const code = roomCode.trim().toUpperCase();
      const { playerId } = await joinRoom(code, name.trim());
      setPlayer(playerId, name.trim());
      setRoomId(code);
      router.push(`/room/${code}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to join room";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [name, roomCode, router, setPlayer, setRoomId]);

  return (
    <main className="relative min-h-dvh flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      {/* Background particles */}
      {PARTICLES.map((emoji, i) => (
        <FloatingParticle key={i} emoji={emoji} delay={i * 0.6} x={10 + (i * 11) % 80} y={10 + (i * 17) % 80} />
      ))}

      {/* Stadium light beams */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-px h-full opacity-10"
          style={{ background: "linear-gradient(180deg, #f5a623, transparent)" }} />
        <div className="absolute top-0 right-1/4 w-px h-full opacity-10"
          style={{ background: "linear-gradient(180deg, #e63946, transparent)" }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="text-7xl mb-4"
          >
            🏏
          </motion.div>

          <h1 className="font-rajdhani font-bold text-5xl text-gradient-hero leading-none mb-2">AI Cricket</h1>
          <h2 className="font-rajdhani font-bold text-3xl text-white/80 mb-3">Quiz Battle</h2>
          <p className="font-inter text-sm text-white/50 max-w-xs mx-auto leading-relaxed">
            Real-time multiplayer IPL trivia powered by{" "}
            <span className="text-brand-gold font-semibold">Gemini AI</span>
          </p>

          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="inline-flex items-center gap-1.5 badge badge-red">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              LIVE MULTIPLAYER
            </span>
            <span className="badge badge-gold">🏆 IPL 2025</span>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="card card-glow p-1"
        >
          {/* Tab Switcher */}
          <div className="flex rounded-xl overflow-hidden mb-1 p-1 gap-1"
            style={{ background: "rgba(255,255,255,0.04)" }}>
            {(["create", "join"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2.5 rounded-lg font-rajdhani font-bold text-sm uppercase tracking-wider transition-all ${
                  tab === t
                    ? "bg-brand-gold text-brand-navy shadow-lg"
                    : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
              >
                {t === "create" ? "⚡ Create Room" : "🚀 Join Room"}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="p-5 space-y-4">
            {/* Name */}
            <div>
              <label className="block font-rajdhani font-semibold text-sm text-white/60 uppercase tracking-wider mb-2">
                Your Name
              </label>
              <input
                className="input"
                placeholder="Enter your player name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={20}
                onKeyDown={(e) => e.key === "Enter" && (tab === "create" ? handleCreate() : handleJoin())}
              />
            </div>

            {/* Difficulty Selector (Create only) */}
            <AnimatePresence>
              {tab === "create" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block font-rajdhani font-semibold text-sm text-white/60 uppercase tracking-wider mb-2">
                    Difficulty
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {DIFFICULTY_OPTIONS.map((d) => (
                      <button
                        key={d.value}
                        onClick={() => setDifficulty(d.value)}
                        className={`py-2.5 rounded-xl font-rajdhani font-bold text-xs uppercase tracking-wider transition-all ${
                          difficulty === d.value
                            ? "text-white shadow-lg scale-105"
                            : "text-white/40 hover:text-white/70 bg-white/5"
                        }`}
                        style={
                          difficulty === d.value
                            ? { background: `${d.color}33`, border: `1.5px solid ${d.color}`, boxShadow: `0 4px 16px ${d.color}30` }
                            : { border: "1.5px solid rgba(255,255,255,0.08)" }
                        }
                      >
                        <span className="block text-base mb-0.5">{d.emoji}</span>
                        {d.label}
                      </button>
                    ))}
                  </div>
                  <p className="font-inter text-xs text-white/30 mt-2 text-center">
                    {difficulty === "easy" ? "20s per question • Great for beginners" :
                     difficulty === "medium" ? "15s per question • Balanced challenge" :
                     difficulty === "hard" ? "10s per question • Expert mode 🧠" :
                     "15s per question • Mix of all difficulties 🔥"}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Room code (join only) */}
            <AnimatePresence>
              {tab === "join" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block font-rajdhani font-semibold text-sm text-white/60 uppercase tracking-wider mb-2">
                    Room Code
                  </label>
                  <input
                    className="input font-rajdhani font-bold text-xl tracking-widest text-center uppercase"
                    placeholder="ABCD12"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* CTA Button */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={tab === "create" ? handleCreate : handleJoin}
              disabled={isSubmitting}
              className={`btn btn-gold btn-lg w-full mt-2 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                  {tab === "create" ? "Creating..." : "Joining..."}
                </span>
              ) : tab === "create" ? (
                "⚡ Create Battle Room"
              ) : (
                "🚀 Join Battle"
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Stats footer */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="flex items-center justify-center gap-6 mt-8 text-center"
        >
          {[
            { label: "Questions", value: "AI ∞" },
            { label: "Powered By", value: "Gemini" },
            { label: "Players", value: "8 max" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-rajdhani font-bold text-lg text-brand-gold">{stat.value}</p>
              <p className="font-inter text-xs text-white/30">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
