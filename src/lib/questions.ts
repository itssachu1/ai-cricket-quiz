import { Question } from "@/types";

// ─── Minimal Fallback Questions ───────────────────────────────────────────────
// Used ONLY when Gemini API is unavailable. Just 5 backup questions.

export const FALLBACK_QUESTIONS: Question[] = [
  {
    id: "fb1",
    text: "Which team won the IPL 2024 title?",
    options: ["Mumbai Indians", "Kolkata Knight Riders", "Chennai Super Kings", "Sunrisers Hyderabad"],
    correctAnswer: 1,
    category: "Season 2024",
    difficulty: "easy",
    funFact: "KKR won their 3rd IPL title in 2024, defeating SRH in the final at Chennai!",
    timeLimit: 15,
  },
  {
    id: "fb2",
    text: "Who won the T20 World Cup 2024?",
    options: ["Australia", "England", "South Africa", "India"],
    correctAnswer: 3,
    category: "Iconic Moments",
    difficulty: "easy",
    funFact: "India won the T20 World Cup 2024 in Barbados under Rohit Sharma's captaincy, ending an 11-year ICC trophy drought!",
    timeLimit: 15,
  },
  {
    id: "fb3",
    text: "Who holds the record for the highest individual score in IPL history?",
    options: ["Virat Kohli", "Chris Gayle", "Brendon McCullum", "AB de Villiers"],
    correctAnswer: 1,
    category: "Records",
    difficulty: "medium",
    funFact: "Chris Gayle smashed 175* off 66 balls for RCB vs Pune Warriors in 2013 — still unbroken!",
    timeLimit: 15,
  },
  {
    id: "fb4",
    text: "Which player has scored the most runs in IPL history?",
    options: ["Rohit Sharma", "Virat Kohli", "Suresh Raina", "David Warner"],
    correctAnswer: 1,
    category: "Players",
    difficulty: "medium",
    funFact: "Virat Kohli is the all-time leading run-scorer in IPL with 8000+ runs, all for Royal Challengers Bangalore!",
    timeLimit: 15,
  },
  {
    id: "fb5",
    text: "How many teams currently compete in the IPL?",
    options: ["8", "10", "12", "14"],
    correctAnswer: 1,
    category: "IPL Teams",
    difficulty: "easy",
    funFact: "IPL expanded to 10 teams in 2022 with the addition of Gujarat Titans and Lucknow Super Giants!",
    timeLimit: 15,
  },
];

/** Get N random questions from the fallback bank (shuffled). */
export function getRandomQuestions(count: number): Question[] {
  const shuffled = [...FALLBACK_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
