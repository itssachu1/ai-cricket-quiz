"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { Room, Player, Question, AnswerRecord, RoomPhase } from "@/types";

// ─── Store Shape ──────────────────────────────────────────────────────────────

interface GameState {
  // Session
  playerId: string | null;
  playerName: string | null;

  // Room
  room: Room | null;
  roomId: string | null;

  // UI
  selectedOption: number | null;
  answerSubmitted: boolean;
  answerState: "idle" | "selected" | "correct" | "wrong" | "timeout";
  scorePopup: number | null; // points to flash
  isLoading: boolean;
  error: string | null;

  // Timer
  timerProgress: number; // 0→1

  // Actions — Session
  setPlayer: (id: string, name: string) => void;

  // Actions — Room
  setRoom: (room: Room | null) => void;
  setRoomId: (id: string | null) => void;

  // Actions — Gameplay
  selectOption: (index: number) => void;
  submitAnswer: (record: AnswerRecord) => void;
  resetRound: () => void;
  setTimerProgress: (progress: number) => void;
  showScorePopup: (points: number) => void;

  // Actions — UI
  setLoading: (v: boolean) => void;
  setError: (msg: string | null) => void;

  // Selectors (derived)
  currentQuestion: () => Question | null;
  currentPlayer: () => Player | null;
  isHost: () => boolean;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameState>()(
  devtools(
    (set, get) => ({
      // Initial state
      playerId: null,
      playerName: null,
      room: null,
      roomId: null,
      selectedOption: null,
      answerSubmitted: false,
      answerState: "idle",
      scorePopup: null,
      isLoading: false,
      error: null,
      timerProgress: 1,

      // ── Session ──────────────────────────────────────────────────────────
      setPlayer: (id, name) => set({ playerId: id, playerName: name }),

      // ── Room ─────────────────────────────────────────────────────────────
      setRoom:   (room)   => set({ room }),
      setRoomId: (roomId) => set({ roomId }),

      // ── Gameplay ─────────────────────────────────────────────────────────
      selectOption: (index) =>
        set((s) =>
          s.answerSubmitted ? s : { selectedOption: index, answerState: "selected" }
        ),

      submitAnswer: (record) =>
        set({
          answerSubmitted: true,
          answerState: record.isCorrect ? "correct" : "wrong",
        }),

      resetRound: () =>
        set({
          selectedOption: null,
          answerSubmitted: false,
          answerState: "idle",
          scorePopup: null,
          timerProgress: 1,
        }),

      setTimerProgress: (progress) => set({ timerProgress: progress }),

      showScorePopup: (points) => {
        set({ scorePopup: points });
        setTimeout(() => set({ scorePopup: null }), 1800);
      },

      // ── UI ────────────────────────────────────────────────────────────────
      setLoading: (isLoading) => set({ isLoading }),
      setError:   (error)     => set({ error }),

      // ── Derived ──────────────────────────────────────────────────────────
      currentQuestion: () => {
        const { room } = get();
        if (!room || !room.questions.length) return null;
        return room.questions[room.currentQuestionIndex] ?? null;
      },

      currentPlayer: () => {
        const { room, playerId } = get();
        if (!room || !playerId) return null;
        return room.players[playerId] ?? null;
      },

      isHost: () => {
        const { room, playerId } = get();
        return room?.hostId === playerId;
      },
    }),
    { name: "cricket-quiz-store" }
  )
);
