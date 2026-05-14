"use client";

/**
 * Custom hook to subscribe to a Firebase room and keep
 * the Zustand store in sync. Handles navigation on phase changes.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { subscribeToRoom } from "@/services/roomService";
import { useGameStore } from "@/store/gameStore";

export function useRoomSync(roomId: string) {
  const router  = useRouter();
  const setRoom = useGameStore((s) => s.setRoom);

  useEffect(() => {
    if (!roomId) return;

    const unsub = subscribeToRoom(roomId, (room) => {
      if (!room) {
        router.push("/");
        return;
      }
      setRoom(room);
    });

    return unsub;
  }, [roomId, router, setRoom]);
}
