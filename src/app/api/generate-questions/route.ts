import { NextRequest, NextResponse } from "next/server";
import { getRandomQuestions } from "@/lib/questions";
import { Question } from "@/types";

export const runtime = "nodejs";

/**
 * POST /api/generate-questions
 * Generates IPL quiz questions via Gemini AI.
 * Falls back to the local question bank if the API key is missing.
 */
export async function POST(req: NextRequest) {
  try {
    const body       = await req.json().catch(() => ({}));
    const count      = Math.min(Number(body.count) || 10, 20);
    const difficulty = body.difficulty || "mixed";

    const apiKey = process.env.GEMINI_API_KEY;

    // ── Gemini AI path ─────────────────────────────────────────────────────
    if (apiKey && apiKey !== "your_gemini_api_key_here") {
      try {
        const { GoogleGenerativeAI } = await import("@google/generative-ai");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const difficultyInstruction =
          difficulty === "easy"   ? "ALL questions should be EASY — basic IPL facts any casual fan would know." :
          difficulty === "medium" ? "ALL questions should be MEDIUM — requires decent IPL knowledge." :
          difficulty === "hard"   ? "ALL questions should be HARD — only a true IPL expert would know these." :
          "Mix of easy (3), medium (4), and hard (3) difficulty levels.";

        const prompt = `You are an IPL cricket quiz master. Generate EXACTLY ${count} FRESH IPL cricket trivia questions.

🎯 DIFFICULTY: ${difficultyInstruction}

📌 MANDATORY TOPICS (include questions from ALL of these):
- IPL 2025 season: latest results, standings, top run-scorers, top wicket-takers, Orange Cap, Purple Cap
- IPL 2024: KKR winning the title, Virat Kohli's Orange Cap, key moments
- T20 World Cup 2024: India winning under Rohit Sharma in Barbados
- All-time IPL legends: Dhoni, Kohli, Rohit, Gayle, AB de Villiers, Bumrah
- Recent player auctions and team changes for IPL 2025
- Current cricket news and trending moments

Return a JSON array. Each object MUST have these exact fields:
[
  {
    "id": "q1",
    "text": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "category": "IPL Teams",
    "difficulty": "easy",
    "funFact": "An exciting fact about the answer",
    "timeLimit": 15
  }
]

RULES:
- "correctAnswer" = index (0-3) of the correct option in "options" array
- "category" must be one of: "IPL Teams", "Players", "Records", "History", "Season 2024", "Iconic Moments"
- "difficulty" must be one of: "easy", "medium", "hard"
- All facts MUST be accurate and up-to-date
- Questions should be FUN and ENGAGING, not boring textbook style
- Each question MUST have exactly 4 options
- Return ONLY the raw JSON array — NO markdown, NO code fences, NO explanation`;

        const result = await model.generateContent(prompt);
        const text   = result.response.text().trim();

        // Parse — strip any markdown fences just in case
        const cleaned   = text.replace(/```json\n?|```\n?/g, "").trim();
        const questions = JSON.parse(cleaned) as Question[];

        if (Array.isArray(questions) && questions.length > 0) {
          console.log(`[Gemini] ✅ Generated ${questions.length} ${difficulty} questions`);
          return NextResponse.json({ questions, source: "gemini" });
        }
      } catch (geminiErr) {
        console.error("[Gemini] ❌ Failed:", geminiErr);
        // Fall through to fallback
      }
    } else {
      console.log("[Gemini] ⚠️ No API key found, using fallback questions");
    }

    // ── Fallback path ──────────────────────────────────────────────────────
    const questions = getRandomQuestions(count);
    return NextResponse.json({ questions, source: "fallback" });
  } catch (err) {
    console.error("[generate-questions] Error:", err);
    const questions = getRandomQuestions(10);
    return NextResponse.json({ questions, source: "fallback" });
  }
}
