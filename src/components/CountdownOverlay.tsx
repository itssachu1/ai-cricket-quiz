"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface CountdownProps {
  onComplete: () => void;
}

export default function CountdownOverlay({ onComplete }: CountdownProps) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count <= 0) { onComplete(); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, onComplete]);

  const messages = ["", "Get Ready!", "3", "2", "1", "GO! 🏏"];
  const display = count === 0 ? "GO! 🏏" : String(count);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: "rgba(15,15,35,0.92)", backdropFilter: "blur(8px)" }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.36, 0.07, 0.19, 0.97] }}
          className="flex flex-col items-center gap-4"
        >
          <div
            className="font-rajdhani font-bold text-center leading-none"
            style={{
              fontSize: count === 0 ? "4rem" : "10rem",
              color: count <= 1 ? "#e63946" : "#f5a623",
              textShadow: `0 0 40px ${count <= 1 ? "rgba(230,57,70,0.8)" : "rgba(245,166,35,0.8)"}`,
            }}
          >
            {display}
          </div>
          {count > 0 && (
            <p className="font-rajdhani font-semibold text-xl text-white/60">
              Get Ready!
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Cricket ball animation */}
      <motion.div
        className="absolute text-6xl"
        animate={{
          x: [-200, 200],
          rotate: [0, 360],
        }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        style={{ bottom: "15%" }}
      >
        🏏
      </motion.div>
    </div>
  );
}
