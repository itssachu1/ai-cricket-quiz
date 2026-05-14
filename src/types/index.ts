// ─── Game Domain Types ────────────────────────────────────────────────────────

export type QuestionCategory =
  | "IPL Teams"
  | "Players"
  | "Records"
  | "History"
  | "Season 2024"
  | "Iconic Moments";

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  text: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0-3 index
  category: QuestionCategory;
  difficulty: Difficulty;
  funFact: string;
  timeLimit: number; // seconds
}

// ─── Player ───────────────────────────────────────────────────────────────────

export interface Player {
  id: string;
  name: string;
  avatar: string; // emoji
  score: number;
  streak: number;
  totalCorrect: number;
  totalAnswered: number;
  fastestAnswerMs: number;
  isHost: boolean;
  isConnected: boolean;
  joinedAt: number;
}

// ─── Answer Record ────────────────────────────────────────────────────────────

export interface AnswerRecord {
  playerId: string;
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  timeMs: number;
  pointsEarned: number;
  submittedAt: number;
}

// ─── Room ─────────────────────────────────────────────────────────────────────

export type RoomPhase =
  | "lobby"
  | "countdown"
  | "question"
  | "reveal"
  | "leaderboard"
  | "finished";

export interface Room {
  id: string;
  hostId: string;
  phase: RoomPhase;
  currentQuestionIndex: number;
  questionStartTime: number | null;
  questions: Question[];
  players: Record<string, Player>;
  answers: Record<string, Record<string, AnswerRecord>>; // questionId → playerId → answer
  createdAt: number;
  startedAt: number | null;
  settings: GameSettings;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface GameSettings {
  totalQuestions: number;
  timePerQuestion: number; // seconds
  maxPlayers: number;
  difficulty: "easy" | "medium" | "hard" | "mixed";
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

export interface ScoreBreakdown {
  base: number;
  speedBonus: number;
  streakMultiplier: number;
  total: number;
}

// ─── Leaderboard Entry ────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  rank: number;
  player: Player;
  accuracy: number; // 0-100
  avgTimeMs: number;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export type AnswerState = "idle" | "selected" | "correct" | "wrong" | "timeout";

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}
