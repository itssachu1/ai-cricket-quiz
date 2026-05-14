"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Question, QuestionCategory } from "@/types";
import { clsx } from "clsx";

const OPTION_LABELS = ["A", "B", "C", "D"];

const CATEGORY_STYLES: Record<QuestionCategory, string> = {
  "IPL Teams":      "badge-blue",
  "Players":        "badge-gold",
  "Records":        "badge-red",
  "History":        "badge-purple",
  "Season 2024":    "badge-green",
  "Iconic Moments": "badge-gold",
};

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedOption: number | null;
  answerState: "idle" | "selected" | "correct" | "wrong" | "timeout";
  onSelectOption: (index: number) => void;
  disabled: boolean;
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOption,
  answerState,
  onSelectOption,
  disabled,
}: QuestionCardProps) {
  const getOptionClass = (index: number) => {
    if (answerState === "idle" || answerState === "selected") {
      return selectedOption === index ? "selected" : "";
    }
    if (index === question.correctAnswer) return "correct";
    if (index === selectedOption && answerState === "wrong") return "wrong";
    return "";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.35 }}
      className="card card-glow w-full max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <span className={`badge ${CATEGORY_STYLES[question.category]}`}>
            {question.category}
          </span>
          <span className={`badge ${
            question.difficulty === "easy"
              ? "badge-green"
              : question.difficulty === "medium"
              ? "badge-gold"
              : "badge-red"
          }`}>
            {question.difficulty}
          </span>
        </div>
        <span className="font-rajdhani font-semibold text-sm text-white/40">
          {questionNumber} / {totalQuestions}
        </span>
      </div>

      <div className="divider" />

      {/* Question Text */}
      <div className="px-6 py-5">
        <p className="font-inter font-semibold text-white text-lg leading-relaxed">
          {question.text}
        </p>
      </div>

      {/* Options */}
      <div className="px-6 pb-6 grid grid-cols-1 gap-3">
        {question.options.map((option, index) => (
          <motion.button
            key={index}
            whileHover={!disabled ? { x: 4 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
            onClick={() => !disabled && onSelectOption(index)}
            disabled={disabled}
            className={clsx("answer-option", getOptionClass(index))}
          >
            {/* Label */}
            <span
              className={clsx(
                "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-rajdhani font-bold text-sm transition-all",
                getOptionClass(index) === "correct"
                  ? "bg-green-500 text-white"
                  : getOptionClass(index) === "wrong"
                  ? "bg-red-500 text-white"
                  : selectedOption === index
                  ? "bg-blue-600 text-white"
                  : "bg-white/10 text-white/60"
              )}
            >
              {OPTION_LABELS[index]}
            </span>
            <span className="flex-1">{option}</span>

            {/* Correct indicator */}
            {answerState !== "idle" && index === question.correctAnswer && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-green-400 text-lg"
              >
                ✓
              </motion.span>
            )}
            {answerState !== "idle" &&
              index === selectedOption &&
              index !== question.correctAnswer && (
                <span className="text-red-400 text-lg">✗</span>
              )}
          </motion.button>
        ))}
      </div>

      {/* Fun fact reveal */}
      <AnimatePresence>
        {(answerState === "correct" || answerState === "wrong") && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mx-6 mb-6 p-4 rounded-xl"
            style={{
              background: "rgba(245,166,35,0.07)",
              border: "1px solid rgba(245,166,35,0.2)",
            }}
          >
            <p className="text-xs font-semibold text-brand-gold uppercase tracking-wider mb-1.5">
              🏏 Fun Fact
            </p>
            <p className="text-sm text-white/80 leading-relaxed">{question.funFact}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
