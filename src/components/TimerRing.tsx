"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TimerRingProps {
  progress: number;     // 0 → 1  (1 = full, 0 = empty)
  timeLeft: number;     // seconds remaining
  totalTime: number;    // total seconds
  size?: number;
}

export default function TimerRing({
  progress,
  timeLeft,
  totalTime,
  size = 96,
}: TimerRingProps) {
  const radius      = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset       = circumference * (1 - progress);

  const isUrgent = timeLeft <= 5;
  const isCritical = timeLeft <= 3;

  const color = isCritical
    ? "#e63946"
    : isUrgent
    ? "#f59e0b"
    : "#f5a623";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Glow backdrop */}
      <div
        className="absolute inset-0 rounded-full blur-md transition-all duration-1000"
        style={{
          background: isCritical
            ? "rgba(230,57,70,0.3)"
            : isUrgent
            ? "rgba(245,158,11,0.25)"
            : "rgba(245,166,35,0.15)",
        }}
      />

      {/* SVG Ring */}
      <svg
        width={size}
        height={size}
        className="absolute rotate-[-90deg]"
        aria-hidden="true"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
        />
      </svg>

      {/* Center number */}
      <AnimatePresence mode="wait">
        <motion.span
          key={timeLeft}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="relative z-10 font-rajdhani font-bold text-white"
          style={{
            fontSize: size * 0.3,
            color,
            textShadow: `0 0 12px ${color}80`,
          }}
        >
          {timeLeft}
        </motion.span>
      </AnimatePresence>

      {/* Urgent pulse ring */}
      {isUrgent && (
        <div
          className="absolute inset-0 rounded-full animate-ping"
          style={{
            border: `2px solid ${color}`,
            opacity: 0.4,
            animationDuration: "0.8s",
          }}
        />
      )}
    </div>
  );
}
