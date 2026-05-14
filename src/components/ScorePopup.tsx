"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ScorePopupProps {
  points: number | null;
}

export default function ScorePopup({ points }: ScorePopupProps) {
  return (
    <AnimatePresence>
      {points !== null && (
        <motion.div
          key={points + "-" + Date.now()}
          initial={{ opacity: 0, y: 0, scale: 0.8 }}
          animate={{ opacity: 1, y: -80, scale: 1.1 }}
          exit={{ opacity: 0, y: -120, scale: 0.9 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="fixed top-1/3 left-1/2 z-[9999] pointer-events-none"
          style={{ transform: "translateX(-50%)" }}
        >
          <div
            className="font-rajdhani font-bold text-4xl whitespace-nowrap"
            style={{
              color: "#f5a623",
              textShadow: "0 0 20px rgba(245,166,35,0.8), 0 0 40px rgba(245,166,35,0.4)",
            }}
          >
            +{points}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
