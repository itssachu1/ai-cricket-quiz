"use client";

import { useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

import { subscribeToRoom, submitAnswer, advanceQuestion } from "@/services/roomService";
import { useGameStore } from "@/store/gameStore";
import { calculateScore, getTimerProgress } from "@/lib/scoring";
import { AnswerRecord } from "@/types";

import TimerRing from "@/components/TimerRing";
import QuestionCard from "@/components/QuestionCard";
import LiveLeaderboard from "@/components/LiveLeaderboard";
import CountdownOverlay from "@/components/CountdownOverlay";
import ScorePopup from "@/components/ScorePopup";

export default function GamePage() {
  const params  = useParams();
  const router  = useRouter();
  const roomId  = params.roomId as string;

  const {
    room, playerId,
    setRoom,
    selectedOption, answerSubmitted, answerState,
    selectOption, submitAnswer: storeSubmitAnswer, resetRound,
    timerProgress, setTimerProgress,
    scorePopup, showScorePopup,
    currentQuestion, currentPlayer, isHost,
  } = useGameStore();

  const timerRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStart = useRef<number>(Date.now());
  const hasAdvanced   = useRef(false);

  // ── Subscribe to room ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!roomId) return;
    const unsub = subscribeToRoom(roomId, (updated) => {
      if (!updated) { router.push("/"); return; }
      setRoom(updated);
      if (updated.phase === "finished") {
        router.push(`/room/${roomId}/results`);
      }
    });
    return unsub;
  }, [roomId, router, setRoom]);

  // ── Timer countdown ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!room || room.phase !== "question" || !room.questionStartTime) return;

    const timeLimit = room.settings.timePerQuestion;
    questionStart.current = room.questionStartTime;
    hasAdvanced.current   = false;

    resetRound();

    timerRef.current = setInterval(() => {
      const progress = getTimerProgress(room.questionStartTime!, timeLimit);
      setTimerProgress(progress);

      if (progress <= 0) {
        clearInterval(timerRef.current!);
        // Auto-timeout if player hasn't answered
        if (!answerSubmitted) {
          storeSubmitAnswer({
            playerId: playerId!,
            questionId: room.questions[room.currentQuestionIndex]?.id ?? "",
            selectedOption: -1,
            isCorrect: false,
            timeMs: timeLimit * 1000,
            pointsEarned: 0,
            submittedAt: Date.now(),
          });
          toast("⏰ Time's up!", { icon: "⚡" });
        }

        // Host advances after reveal window
        if (isHost() && !hasAdvanced.current) {
          hasAdvanced.current = true;
          setTimeout(() => advanceQuestion(room), 3500);
        }
      }
    }, 200);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.phase, room?.currentQuestionIndex, room?.questionStartTime]);

  // ── Handle answer selection ────────────────────────────────────────────────
  const handleSelectOption = useCallback(
    async (index: number) => {
      if (answerSubmitted || !room || !playerId) return;
      const question = room.questions[room.currentQuestionIndex];
      if (!question) return;

      selectOption(index);

      const timeMs    = Date.now() - questionStart.current;
      const player    = currentPlayer();
      const streak    = player?.streak ?? 0;
      const isCorrect = index === question.correctAnswer;
      const score     = isCorrect
        ? calculateScore(timeMs, streak, room.settings.timePerQuestion)
        : { base: 0, speedBonus: 0, streakMultiplier: 1, total: 0 };

      const record: AnswerRecord = {
        playerId,
        questionId: question.id,
        selectedOption: index,
        isCorrect,
        timeMs,
        pointsEarned: score.total,
        submittedAt: Date.now(),
      };

      storeSubmitAnswer(record);

      if (isCorrect) {
        showScorePopup(score.total);
        toast.success(`+${score.total} pts${score.streakMultiplier > 1 ? ` 🔥 ${score.streakMultiplier}x` : ""}!`, {
          duration: 1500,
        });
      }

      await submitAnswer(roomId, record);
    },
    [answerSubmitted, room, playerId, selectOption, currentPlayer, storeSubmitAnswer, showScorePopup, roomId]
  );

  // ── Derived values ─────────────────────────────────────────────────────────
  const question    = currentQuestion();
  const player      = currentPlayer();
  const timeLeft    = room
    ? Math.max(
        0,
        Math.round(
          room.settings.timePerQuestion -
            (room.questionStartTime ? (Date.now() - room.questionStartTime) / 1000 : 0)
        )
      )
    : 0;


  // ── Loading state ──────────────────────────────────────────────────────────
  if (!room || !question) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-5xl"
        >
          🏏
        </motion.div>
      </div>
    );
  }

  return (
    <main className="min-h-dvh flex flex-col px-4 py-4 max-w-2xl mx-auto">
      {/* Score Popup */}
      <ScorePopup points={scorePopup} />

      {/* Countdown overlay */}
      <AnimatePresence>
        {room.phase === "countdown" && (
          <CountdownOverlay onComplete={() => {}} />
        )}
      </AnimatePresence>

      {/* Between-question leaderboard */}
      <AnimatePresence>
        {room.phase === "leaderboard" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center p-6"
            style={{ background: "rgba(15,15,35,0.95)", backdropFilter: "blur(8px)" }}
          >
            <h2 className="font-rajdhani font-bold text-2xl text-white mb-1">
              ⚡ Round {room.currentQuestionIndex + 1} Done!
            </h2>
            <p className="font-inter text-sm text-white/50 mb-6">Next question in a moment...</p>
            <div className="w-full max-w-sm">
              <LiveLeaderboard
                players={room.players}
                currentPlayerId={playerId}
                compact
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <div>
            <p className="font-rajdhani font-bold text-sm text-white/50 uppercase">
              Question
            </p>
            <p className="font-rajdhani font-bold text-xl text-white leading-none">
              {room.currentQuestionIndex + 1}
              <span className="text-white/30 text-sm"> / {room.questions.length}</span>
            </p>
          </div>

          {/* Progress dots */}
          <div className="hidden sm:flex gap-1">
            {room.questions.map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i < room.currentQuestionIndex
                      ? "#22c55e"
                      : i === room.currentQuestionIndex
                      ? "#f5a623"
                      : "rgba(255,255,255,0.15)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Timer */}
        <TimerRing
          progress={timerProgress}
          timeLeft={timeLeft}
          totalTime={room.settings.timePerQuestion}
          size={72}
        />

        {/* My Score */}
        <div className="text-right">
          <p className="font-rajdhani font-bold text-sm text-white/50 uppercase">Score</p>
          <motion.p
            key={player?.score}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.3 }}
            className="font-rajdhani font-bold text-xl text-brand-gold leading-none"
          >
            {(player?.score ?? 0).toLocaleString()}
          </motion.p>
        </div>
      </div>

      {/* Streak indicator */}
      <AnimatePresence>
        {(player?.streak ?? 0) >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex justify-center mb-3"
          >
            <div className="streak-badge">
              🔥 {player?.streak}x Streak —{" "}
              {player!.streak >= 4
                ? "2.5× MEGA BONUS!"
                : player!.streak >= 3
                ? "2× DOUBLE BONUS!"
                : "1.5× COMBO!"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question Card */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <QuestionCard
            key={question.id}
            question={question}
            questionNumber={room.currentQuestionIndex + 1}
            totalQuestions={room.questions.length}
            selectedOption={selectedOption}
            answerState={answerState}
            onSelectOption={handleSelectOption}
            disabled={answerSubmitted}
          />
        </AnimatePresence>
      </div>

      {/* Mini Leaderboard (bottom) */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <p className="font-rajdhani font-semibold text-xs uppercase tracking-wider text-white/30">
            Live Standings
          </p>
        </div>
        <LiveLeaderboard
          players={room.players}
          currentPlayerId={playerId}
          compact
        />
      </div>
    </main>
  );
}
