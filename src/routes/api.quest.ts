import { createServerFileRoute } from "@tanstack/react-start/server";
import { getStore } from "@netlify/blobs";
import { getRandomQuestions } from "@/utils/questGenerator";
import { getDailyArcTasks, getArcTaskById } from "@/utils/arcNetworkIntegration";

export interface DailyQuestState {
  date: string;
  wallet: string;
  quests: QuestItem[];
  completedIds: string[];
  totalPointsEarned: number;
  lastUpdated: string;
}

export interface QuestItem {
  id: string;
  type: "question" | "arc";
  title: string;
  description: string;
  points: number;
  completed: boolean;
  data: Record<string, unknown>;
}

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

function generateDailyQuests(date: string): Omit<QuestItem, "completed">[] {
  // 10 question quests + 5 Arc Network tasks = 15 total
  const seed = Array.from(date).reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const questions = getRandomQuestions(10, seed);
  const arcTasks = getDailyArcTasks(date, 5);

  const questionQuests: Omit<QuestItem, "completed">[] = questions.map(
    (q, i) => ({
      id: `daily-q-${date}-${i}`,
      type: "question" as const,
      title: `Detect #${i + 1}: ${q.category.replace(/_/g, " ")}`,
      description: `Is this ${q.category.replace(/_/g, " ")} AI-generated or human-written?`,
      points: q.points,
      data: {
        questionId: q.id,
        category: q.category,
        difficulty: q.difficulty,
        content: q.content,
        timeLimit: q.timeLimit,
      },
    })
  );

  const arcQuests: Omit<QuestItem, "completed">[] = arcTasks.map((task) => ({
    id: `daily-arc-${date}-${task.id}`,
    type: "arc" as const,
    title: task.title,
    description: task.description,
    points: task.points,
    data: {
      taskId: task.id,
      taskType: task.type,
      instruction: task.instruction,
      actionUrl: task.actionUrl,
      xpReward: task.xpReward,
      arcPoints: task.arcPoints,
      difficulty: task.difficulty,
      estimatedTime: task.estimatedTime,
      tags: task.tags,
    },
  }));

  return [...questionQuests, ...arcQuests];
}

function getQuestStore() {
  return getStore({ name: "daily-quests", consistency: "strong" });
}

async function getDailyQuestState(
  wallet: string,
  date: string
): Promise<DailyQuestState> {
  const store = getQuestStore();
  const key = `${date}:${wallet}`;

  try {
    const existing = await store.get(key, { type: "json" });
    if (existing) return existing as DailyQuestState;
  } catch {}

  // Generate fresh quests for this wallet+date
  const questDefs = generateDailyQuests(date);
  const state: DailyQuestState = {
    date,
    wallet,
    quests: questDefs.map((q) => ({ ...q, completed: false })),
    completedIds: [],
    totalPointsEarned: 0,
    lastUpdated: new Date().toISOString(),
  };

  try {
    const store2 = getQuestStore();
    await store2.setJSON(key, state);
  } catch {}

  return state;
}

export const ServerRoute = createServerFileRoute("/api/quest").methods({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const wallet = url.searchParams.get("wallet") || "anonymous";
    const date = getTodayDate();

    const state = await getDailyQuestState(wallet, date);

    // Mask question answers in response
    const safeQuests = state.quests.map((q) => {
      if (q.type === "question") {
        const { ...safeData } = q.data;
        return { ...q, data: safeData };
      }
      return q;
    });

    return Response.json({
      date,
      quests: safeQuests,
      completedIds: state.completedIds,
      totalPointsEarned: state.totalPointsEarned,
      progress: {
        completed: state.completedIds.length,
        total: state.quests.length,
        percentage: Math.round(
          (state.completedIds.length / state.quests.length) * 100
        ),
      },
    });
  },

  POST: async ({ request }) => {
    const body = await request.json();
    const { wallet = "anonymous", questId, proof } = body;

    if (!questId) {
      return Response.json({ error: "questId required" }, { status: 400 });
    }

    const date = getTodayDate();
    const state = await getDailyQuestState(wallet, date);

    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) {
      return Response.json({ error: "Quest not found" }, { status: 404 });
    }

    if (state.completedIds.includes(questId)) {
      return Response.json({ error: "Already completed", alreadyDone: true });
    }

    // For Arc tasks, accept proof (tx hash or username)
    // For question quests, validate the answer
    if (quest.type === "question") {
      const { answer } = body;
      if (typeof answer !== "boolean") {
        return Response.json(
          { error: "answer (boolean) required for question quests" },
          { status: 400 }
        );
      }

      const questionId = quest.data.questionId as string;
      // Import getQuestionById inline to avoid circular
      const { getQuestionById } = await import("@/utils/questGenerator");
      const question = getQuestionById(questionId);
      if (!question) {
        return Response.json({ error: "Question data missing" }, { status: 500 });
      }

      const correct = answer === question.isAI;
      if (!correct) {
        return Response.json({
          success: false,
          correct: false,
          isAI: question.isAI,
          explanation: question.explanation,
          pointsEarned: 0,
        });
      }
    }

    // Mark complete
    const updated: DailyQuestState = {
      ...state,
      completedIds: [...state.completedIds, questId],
      totalPointsEarned: state.totalPointsEarned + quest.points,
      quests: state.quests.map((q) =>
        q.id === questId ? { ...q, completed: true } : q
      ),
      lastUpdated: new Date().toISOString(),
    };

    const store = getQuestStore();
    await store.setJSON(`${date}:${wallet}`, updated);

    return Response.json({
      success: true,
      correct: true,
      pointsEarned: quest.points,
      totalPointsEarned: updated.totalPointsEarned,
      completedCount: updated.completedIds.length,
      allComplete: updated.completedIds.length === updated.quests.length,
    });
  },
});
