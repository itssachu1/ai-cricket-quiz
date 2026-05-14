"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import { useGameStore } from "@/store/gameStore";
import { calculateScore } from "@/lib/scoring";
import { AnswerRecord, Room, Player } from "@/types";
import { DEMO_PLAYER_ID } from "@/hooks/useDemoMode";

import TimerRing from "@/components/TimerRing";
import QuestionCard from "@/components/QuestionCard";
import LiveLeaderboard from "@/components/LiveLeaderboard";
import CountdownOverlay from "@/components/CountdownOverlay";
import ScorePopup from "@/components/ScorePopup";
import Podium from "@/components/Podium";

// ─── Demo-local room state machine ───────────────────────────────────────────

function updateDemoPlayer(room: Room, patch: Partial<Player>): Room {
  const player = room.players[DEMO_PLAYER_ID];
  return {
    ...room,
    players: {
      ...room.players,
      [DEMO_PLAYER_ID]: { ...player, ...patch },
    },
  };
}

export default function DemoPage() {
  const router = useRouter();
  const {
    room, playerId,
    setRoom,
    selectedOption, answerSubmitted, answerState,
    selectOption, submitAnswer: storeSubmitAnswer, resetRound,
    timerProgress, setTimerProgress,
    scorePopup, showScorePopup,
    currentQuestion, currentPlayer,
  } = useGameStore();

  const [phase, setPhase]       = useState<"countdown" | "question" | "reveal" | "between" | "finished">("countdown");
  const [qIndex, setQIndex]     = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [startTime, setStartTime] = useState(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasAdvanced = useRef(false);

  // ── Bootstrap room into "question" phase after countdown ──────────────────
  const beginQuestion = useCallback((index: number) => {
    if (!room) return;
    hasAdvanced.current = false;
    const now = Date.now();
    setStartTime(now);
    setTimeLeft(room.settings.timePerQuestion);
    setPhase("question");
    resetRound();

    const updated: Room = {
      ...room,
      phase:                "question",
      currentQuestionIndex: index,
      questionStartTime:    now,
    };
    setRoom(updated);
  }, [room, resetRound, setRoom]);

  // ── Start first question after countdown ──────────────────────────────────
  const handleCountdownComplete = useCallback(() => {
    beginQuestion(0);
  }, [beginQuestion]);

  // ── Timer tick ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "question") return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        setTimerProgress(next / (room?.settings.timePerQuestion ?? 15));

        if (next <= 0) {
          clearInterval(timerRef.current!);
          if (!answerSubmitted && !hasAdvanced.current) {
            // Auto-timeout
            storeSubmitAnswer({
              playerId:       DEMO_PLAYER_ID,
              questionId:     room?.questions[qIndex]?.id ?? "",
              selectedOption: -1,
              isCorrect:      false,
              timeMs:         (room?.settings.timePerQuestion ?? 15) * 1000,
              pointsEarned:   0,
              submittedAt:    Date.now(),
            });
            toast("⏰ Time's up!", { icon: "⚡" });
          }
          if (!hasAdvanced.current) {
            hasAdvanced.current = true;
            setPhase("reveal");
            setTimeout(() => advanceToNext(), 2800);
          }
        }
        return Math.max(0, next);
      });
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, qIndex]);

  // ── Advance to next question ──────────────────────────────────────────────
  const advanceToNext = useCallback(() => {
    if (!room) return;
    const next = qIndex + 1;
    if (next >= room.questions.length) {
      setPhase("finished");
      setRoom({ ...room, phase: "finished" });
      return;
    }
    setPhase("between");
    setTimeout(() => {
      setQIndex(next);
      beginQuestion(next);
    }, 3000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, qIndex, beginQuestion]);

  // ── Handle answer ─────────────────────────────────────────────────────────
  const handleSelectOption = useCallback((index: number) => {
    if (answerSubmitted || !room || phase !== "question") return;
    if (hasAdvanced.current) return;

    const question  = room.questions[qIndex];
    if (!question) return;

    clearInterval(timerRef.current!);
    selectOption(index);

    const timeMs    = Date.now() - startTime;
    const player    = currentPlayer();
    const streak    = player?.streak ?? 0;
    const isCorrect = index === question.correctAnswer;
    const score     = isCorrect
      ? calculateScore(timeMs, streak, room.settings.timePerQuestion)
      : { base: 0, speedBonus: 0, streakMultiplier: 1, total: 0 };

    const record: AnswerRecord = {
      playerId:       DEMO_PLAYER_ID,
      questionId:     question.id,
      selectedOption: index,
      isCorrect,
      timeMs,
      pointsEarned:   score.total,
      submittedAt:    Date.now(),
    };

    storeSubmitAnswer(record);

    // Update local demo room player stats
    const p         = room.players[DEMO_PLAYER_ID];
    const newStreak = isCorrect ? p.streak + 1 : 0;
    const updated   = updateDemoPlayer(room, {
      score:           p.score + score.total,
      streak:          newStreak,
      totalCorrect:    p.totalCorrect + (isCorrect ? 1 : 0),
      totalAnswered:   p.totalAnswered + 1,
      fastestAnswerMs: Math.min(p.fastestAnswerMs ?? Infinity, timeMs),
    });
    setRoom(updated);

    if (isCorrect) {
      showScorePopup(score.total);
      toast.success(
        `+${score.total} pts${score.streakMultiplier > 1 ? ` 🔥 ${score.streakMultiplier}x` : ""}!`,
        { duration: 1500 }
      );
    }

    hasAdvanced.current = true;
    setPhase("reveal");
    setTimeout(() => advanceToNext(), 2800);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answerSubmitted, room, phase, qIndex, startTime, selectOption, storeSubmitAnswer, showScorePopup, advanceToNext]);

  // ── Guards ────────────────────────────────────────────────────────────────
  if (!room) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4">
        <p className="font-rajdhani text-xl text-white/60">No game in progress.</p>
        <button className="btn btn-gold" onClick={() => router.push("/")}>← Back to Home</button>
      </div>
    );
  }

  const question   = room.questions[qIndex];
  const player     = room.players[DEMO_PLAYER_ID];

  // ── Finished Screen ───────────────────────────────────────────────────────
  if (phase === "finished") {
    return (
      <main className="min-h-dvh px-4 py-8 max-w-lg mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="text-6xl mb-3">🏆</div>
          <h1 className="font-rajdhani font-bold text-4xl text-gradient-gold">Game Over!</h1>
          <p className="text-white/50 text-sm mt-2 font-inter">Demo complete — great job!</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="card-gold p-5 text-center mb-6"
        >
          <p className="font-rajdhani text-xs uppercase tracking-widest text-white/40 mb-1">Your Result</p>
          <div className="flex items-center justify-center gap-6">
            <div>
              <p className="font-rajdhani font-bold text-3xl text-brand-gold">{player.score.toLocaleString()}</p>
              <p className="text-xs text-white/40 font-inter">Points</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="font-rajdhani font-bold text-3xl text-white">
                {player.totalCorrect}/{player.totalAnswered}
              </p>
              <p className="text-xs text-white/40 font-inter">Correct</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <p className="font-rajdhani font-bold text-3xl text-brand-gold">
                {Math.round((player.totalCorrect / Math.max(player.totalAnswered, 1)) * 100)}%
              </p>
              <p className="text-xs text-white/40 font-inter">Accuracy</p>
            </div>
          </div>
        </motion.div>

        <Podium players={room.players} currentPlayerId={DEMO_PLAYER_ID} />

        <div className="flex gap-3 mt-8">
          <button onClick={() => router.push("/")} className="btn btn-outline flex-1">🏠 Home</button>
          <button onClick={() => window.location.reload()} className="btn btn-gold flex-1">⚡ Play Again</button>
        </div>

        <p className="text-center mt-6 text-xs text-white/30 font-inter">
          🔑 Add Firebase keys to unlock real multiplayer!
        </p>
      </main>
    );
  }

  // ── Game Screen ───────────────────────────────────────────────────────────
  return (
    <main className="min-h-dvh flex flex-col px-4 py-4 max-w-2xl mx-auto">
      <ScorePopup points={scorePopup} />

      {/* Countdown */}
      <AnimatePresence>
        {phase === "countdown" && <CountdownOverlay onComplete={handleCountdownComplete} />}
      </AnimatePresence>

      {/* Between questions overlay */}
      <AnimatePresence>
        {phase === "between" && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-6"
            style={{ background: "rgba(15,15,35,0.95)", backdropFilter: "blur(8px)" }}
          >
            <h2 className="font-rajdhani font-bold text-2xl text-white mb-1">
              ⚡ Round {qIndex + 1} Done!
            </h2>
            <p className="text-sm text-white/50 mb-6 font-inter">Next question loading...</p>
            <div className="card-gold px-8 py-4 text-center">
              <p className="font-rajdhani font-bold text-3xl text-brand-gold">{player.score.toLocaleString()}</p>
              <p className="text-xs text-white/40">Total Score</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Demo banner */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="badge badge-purple">🎮 DEMO MODE</span>
          <button onClick={() => router.push("/")} className="text-white/30 hover:text-white/60 text-xs transition-colors">
            ← Exit
          </button>
        </div>
        <span className="badge badge-gold">Solo Practice</span>
      </div>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div>
            <p className="font-rajdhani font-bold text-sm text-white/50 uppercase">Question</p>
            <p className="font-rajdhani font-bold text-xl text-white leading-none">
              {qIndex + 1}
              <span className="text-white/30 text-sm"> / {room.questions.length}</span>
            </p>
          </div>
          {/* Progress dots */}
          <div className="hidden sm:flex gap-1">
            {room.questions.map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{
                  background:
                    i < qIndex ? "#22c55e"
                    : i === qIndex ? "#f5a623"
                    : "rgba(255,255,255,0.15)",
                }}
              />
            ))}
          </div>
        </div>

        <TimerRing
          progress={timerProgress}
          timeLeft={timeLeft}
          totalTime={room.settings.timePerQuestion}
          size={72}
        />

        <div className="text-right">
          <p className="font-rajdhani font-bold text-sm text-white/50 uppercase">Score</p>
          <motion.p
            key={player.score}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.3 }}
            className="font-rajdhani font-bold text-xl text-brand-gold leading-none"
          >
            {player.score.toLocaleString()}
          </motion.p>
        </div>
      </div>

      {/* Streak badge */}
      <AnimatePresence>
        {player.streak >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="flex justify-center mb-3"
          >
            <div className="streak-badge">
              🔥 {player.streak}x Streak —{" "}
              {player.streak >= 4 ? "2.5× MEGA BONUS!" : player.streak >= 3 ? "2× DOUBLE BONUS!" : "1.5× COMBO!"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {question && (
            <QuestionCard
              key={question.id}
              question={question}
              questionNumber={qIndex + 1}
              totalQuestions={room.questions.length}
              selectedOption={selectedOption}
              answerState={answerState}
              onSelectOption={handleSelectOption}
              disabled={answerSubmitted || phase === "reveal"}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Stats bar */}
      <div className="mt-4 flex items-center justify-center gap-6 text-center py-3 rounded-xl"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div>
          <p className="font-rajdhani font-bold text-lg text-brand-gold">{player.totalCorrect}</p>
          <p className="text-xs text-white/30 font-inter">Correct</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div>
          <p className="font-rajdhani font-bold text-lg text-white">{player.streak}</p>
          <p className="text-xs text-white/30 font-inter">Streak</p>
        </div>
        <div className="w-px h-8 bg-white/10" />
        <div>
          <p className="font-rajdhani font-bold text-lg text-white">
            {room.questions.length - qIndex - 1}
          </p>
          <p className="text-xs text-white/30 font-inter">Remaining</p>
        </div>
      </div>
    </main>
  );
}
