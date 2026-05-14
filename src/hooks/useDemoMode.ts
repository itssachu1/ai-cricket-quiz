"use client";

/**
 * Demo Mode — runs a complete solo game locally without Firebase.
 * Uses Zustand store + local question bank. Perfect for testing all UI flows.
 */

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/gameStore";
import { getRandomQuestions } from "@/lib/questions";
import { Room, Player } from "@/types";
import { pickAvatar } from "@/lib/scoring";

const DEMO_ROOM_ID = "DEMO01";
const DEMO_PLAYER_ID = "demo-player-local";

export function useDemoMode() {
  const router = useRouter();
  const { setRoom, setPlayer, setRoomId } = useGameStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startDemo = useCallback((playerName: string) => {
    const name = playerName.trim() || "You";

    const demoPlayer: Player = {
      id:              DEMO_PLAYER_ID,
      name,
      avatar:          pickAvatar(),
      score:           0,
      streak:          0,
      totalCorrect:    0,
      totalAnswered:   0,
      fastestAnswerMs: Infinity,
      isHost:          true,
      isConnected:     true,
      joinedAt:        Date.now(),
    };

    // Build a local room — no Firebase
    const demoRoom: Room = {
      id:                   DEMO_ROOM_ID,
      hostId:               DEMO_PLAYER_ID,
      phase:                "lobby",
      currentQuestionIndex: 0,
      questionStartTime:    null,
      questions:            getRandomQuestions(10),
      players:              { [DEMO_PLAYER_ID]: demoPlayer },
      answers:              {},
      createdAt:            Date.now(),
      startedAt:            null,
      settings: {
        totalQuestions:   10,
        timePerQuestion:  15,
        maxPlayers:       8,
      },
    };

    setPlayer(DEMO_PLAYER_ID, name);
    setRoomId(DEMO_ROOM_ID);
    setRoom(demoRoom);

    router.push(`/demo`);
  }, [router, setPlayer, setRoomId, setRoom]);

  return { startDemo };
}

export { DEMO_ROOM_ID, DEMO_PLAYER_ID };
