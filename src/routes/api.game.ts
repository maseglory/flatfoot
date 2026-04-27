import { createServerFileRoute } from "@tanstack/react-start/server";
import { getStore } from "@netlify/blobs";
import {
  getQuestionById,
  getRandomQuestions,
  TOTAL_QUESTIONS,
} from "@/utils/questGenerator";

export interface UserProgress {
  walletAddress: string;
  totalScore: number;
  questionsAnswered: number;
  correctAnswers: number;
  streak: number;
  lastPlayed: string;
  level: number;
  xp: number;
}

function getProgressStore() {
  return getStore({ name: "game-progress", consistency: "strong" });
}

export const ServerRoute = createServerFileRoute("/api/game").methods({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const action = url.searchParams.get("action");
    const wallet = url.searchParams.get("wallet") || "anonymous";

    if (action === "question") {
      const seed = Date.now() + Math.floor(Math.random() * 10000);
      const questions = getRandomQuestions(1, seed);
      const q = questions[0];
      // Never send isAI or explanation to client before answer
      return Response.json({
        id: q.id,
        category: q.category,
        difficulty: q.difficulty,
        content: q.content,
        points: q.points,
        timeLimit: q.timeLimit,
        total: TOTAL_QUESTIONS,
      });
    }

    if (action === "progress") {
      try {
        const store = getProgressStore();
        const progress = await store.get(wallet, { type: "json" });
        return Response.json(
          progress || {
            walletAddress: wallet,
            totalScore: 0,
            questionsAnswered: 0,
            correctAnswers: 0,
            streak: 0,
            lastPlayed: "",
            level: 1,
            xp: 0,
          }
        );
      } catch {
        return Response.json({
          walletAddress: wallet,
          totalScore: 0,
          questionsAnswered: 0,
          correctAnswers: 0,
          streak: 0,
          lastPlayed: "",
          level: 1,
          xp: 0,
        });
      }
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  },

  POST: async ({ request }) => {
    const body = await request.json();
    const { questionId, answer, wallet = "anonymous" } = body;

    if (!questionId || typeof answer !== "boolean") {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const question = getQuestionById(questionId);
    if (!question) {
      return Response.json({ error: "Question not found" }, { status: 404 });
    }

    const correct = answer === question.isAI;

    // Update user progress in Netlify Blobs
    try {
      const store = getProgressStore();
      const existing = (await store.get(wallet, {
        type: "json",
      })) as UserProgress | null;

      const prev: UserProgress = existing || {
        walletAddress: wallet,
        totalScore: 0,
        questionsAnswered: 0,
        correctAnswers: 0,
        streak: 0,
        lastPlayed: "",
        level: 1,
        xp: 0,
      };

      const earnedPoints = correct ? question.points : 0;
      const earnedXP = correct ? question.points * 2 : 5;
      const newXP = prev.xp + earnedXP;
      const newLevel = Math.floor(newXP / 500) + 1;

      const updated: UserProgress = {
        ...prev,
        totalScore: prev.totalScore + earnedPoints,
        questionsAnswered: prev.questionsAnswered + 1,
        correctAnswers: prev.correctAnswers + (correct ? 1 : 0),
        streak: correct ? prev.streak + 1 : 0,
        lastPlayed: new Date().toISOString(),
        xp: newXP,
        level: newLevel,
      };

      await store.setJSON(wallet, updated);

      return Response.json({
        correct,
        isAI: question.isAI,
        explanation: question.explanation,
        pointsEarned: earnedPoints,
        xpEarned: earnedXP,
        newScore: updated.totalScore,
        newStreak: updated.streak,
        newLevel: updated.level,
        newXP: updated.xp,
      });
    } catch (e) {
      // If blobs fail, still return the result
      return Response.json({
        correct,
        isAI: question.isAI,
        explanation: question.explanation,
        pointsEarned: correct ? question.points : 0,
        xpEarned: correct ? question.points * 2 : 5,
      });
    }
  },
});
