/**
 * Firebase Realtime Database service layer.
 * All DB reads/writes are encapsulated here — components never touch the DB directly.
 */

import {
  ref,
  set,
  get,
  update,
  onValue,
} from "firebase/database";
import { signInAnonymously } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { Room, Player, AnswerRecord, Question, GameSettings } from "@/types";
import { generateRoomCode, pickAvatar } from "@/lib/scoring";
import { getRandomQuestions } from "@/lib/questions";

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function ensureAnonymousAuth(): Promise<string> {
  if (!auth) throw new Error("Firebase not configured. Add keys to .env.local");
  if (auth.currentUser) return auth.currentUser.uid;
  const cred = await signInAnonymously(auth);
  return cred.user.uid;
}

// ─── Room ─────────────────────────────────────────────────────────────────────

export async function createRoom(
  hostName: string,
  settings: GameSettings
): Promise<{ roomId: string; playerId: string }> {
  const playerId = await ensureAnonymousAuth();
  const roomId   = generateRoomCode();

  const host: Player = {
    id: playerId,
    name: hostName,
    avatar: pickAvatar(),
    score: 0,
    streak: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    fastestAnswerMs: 0,
    isHost: true,
    isConnected: true,
    joinedAt: Date.now(),
  };

  const room: Omit<Room, "questions"> & { questions: Question[] } = {
    id: roomId,
    hostId: playerId,
    phase: "lobby",
    currentQuestionIndex: 0,
    questionStartTime: null,
    questions: [],
    players: { [playerId]: host },
    answers: {},
    createdAt: Date.now(),
    startedAt: null,
    settings,
  };

  await set(ref(db, `rooms/${roomId}`), room);
  return { roomId, playerId };
}

export async function joinRoom(
  roomId: string,
  playerName: string
): Promise<{ playerId: string; room: Room }> {
  const playerId = await ensureAnonymousAuth();

  const snapshot = await get(ref(db, `rooms/${roomId}`));
  if (!snapshot.exists()) throw new Error("Room not found. Check the code and try again.");

  const room = snapshot.val() as Room;
  if (room.phase !== "lobby") throw new Error("Game has already started!");
  if (Object.keys(room.players || {}).length >= room.settings.maxPlayers) {
    throw new Error("Room is full!");
  }

  const player: Player = {
    id: playerId,
    name: playerName,
    avatar: pickAvatar(),
    score: 0,
    streak: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    fastestAnswerMs: 0,
    isHost: false,
    isConnected: true,
    joinedAt: Date.now(),
  };

  await update(ref(db, `rooms/${roomId}/players`), { [playerId]: player });
  return { playerId, room };
}

// ─── Game Control ─────────────────────────────────────────────────────────────

export async function startGame(roomId: string): Promise<void> {
  // Read room settings to get difficulty
  const roomSnap = await get(ref(db, `rooms/${roomId}/settings`));
  const settings = roomSnap.val() || { totalQuestions: 10, difficulty: "mixed" };

  // Try Gemini AI first, fall back to local question bank
  let questions;
  try {
    const res = await fetch("/api/generate-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        count: settings.totalQuestions || 10,
        difficulty: settings.difficulty || "mixed",
      }),
    });
    const data = await res.json();
    questions = data.questions;
    console.log(`[Quiz] ✅ Loaded ${questions.length} questions (${settings.difficulty}) from: ${data.source}`);
  } catch (err) {
    console.warn("[Quiz] ❌ API failed, using fallback:", err);
    questions = getRandomQuestions(settings.totalQuestions || 10);
  }

  await update(ref(db, `rooms/${roomId}`), {
    phase: "countdown",
    questions,
    startedAt: Date.now(),
    currentQuestionIndex: 0,
    questionStartTime: null,
  });

  // After 3-second countdown, go to first question
  setTimeout(async () => {
    await update(ref(db, `rooms/${roomId}`), {
      phase: "question",
      questionStartTime: Date.now(),
    });
  }, 3000);
}

export async function advanceQuestion(room: Room): Promise<void> {
  const next = room.currentQuestionIndex + 1;

  if (next >= room.questions.length) {
    await update(ref(db, `rooms/${room.id}`), { phase: "finished" });
    return;
  }

  // Show leaderboard between questions (2 seconds)
  await update(ref(db, `rooms/${room.id}`), { phase: "leaderboard" });

  setTimeout(async () => {
    await update(ref(db, `rooms/${room.id}`), {
      phase: "question",
      currentQuestionIndex: next,
      questionStartTime: Date.now(),
    });
  }, 4000);
}

// ─── Answers ──────────────────────────────────────────────────────────────────

export async function submitAnswer(
  roomId: string,
  record: AnswerRecord
): Promise<void> {
  const path = `rooms/${roomId}/answers/${record.questionId}/${record.playerId}`;
  await set(ref(db, path), record);

  // Update player score & streak
  const playerRef = ref(db, `rooms/${roomId}/players/${record.playerId}`);
  const snap      = await get(playerRef);
  const player    = snap.val() as Player;

  const newStreak  = record.isCorrect ? player.streak + 1 : 0;
  const fastestMs  = player.fastestAnswerMs > 0 ? Math.min(player.fastestAnswerMs, record.timeMs) : record.timeMs;

  await update(playerRef, {
    score:         player.score + record.pointsEarned,
    streak:        newStreak,
    totalCorrect:  player.totalCorrect + (record.isCorrect ? 1 : 0),
    totalAnswered: player.totalAnswered + 1,
    fastestAnswerMs: fastestMs,
  });
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export function subscribeToRoom(
  roomId: string,
  callback: (room: Room | null) => void
): () => void {
  const roomRef = ref(db, `rooms/${roomId}`);
  const unsub = onValue(roomRef, (snap) => {
    callback(snap.exists() ? (snap.val() as Room) : null);
  });
  return unsub;
}
