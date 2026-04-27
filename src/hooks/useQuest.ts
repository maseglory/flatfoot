import { useState, useEffect, useCallback } from "react";
import type { DailyQuestState, QuestItem } from "@/routes/api.quest";

export interface QuestProgress {
  completed: number;
  total: number;
  percentage: number;
}

export interface UseQuestReturn {
  quests: QuestItem[];
  completedIds: string[];
  totalPointsEarned: number;
  progress: QuestProgress;
  date: string;
  loading: boolean;
  error: string | null;
  completeQuestionQuest: (
    questId: string,
    answer: boolean
  ) => Promise<CompleteResult | null>;
  completeArcQuest: (
    questId: string,
    proof?: string
  ) => Promise<CompleteResult | null>;
  refresh: () => Promise<void>;
}

export interface CompleteResult {
  success: boolean;
  correct?: boolean;
  isAI?: boolean;
  explanation?: string;
  pointsEarned: number;
  totalPointsEarned: number;
  completedCount: number;
  allComplete: boolean;
  alreadyDone?: boolean;
  error?: string;
}

export function useQuest(wallet: string = "anonymous"): UseQuestReturn {
  const [quests, setQuests] = useState<QuestItem[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [totalPointsEarned, setTotalPointsEarned] = useState(0);
  const [progress, setProgress] = useState<QuestProgress>({
    completed: 0,
    total: 15,
    percentage: 0,
  });
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/quest?wallet=${encodeURIComponent(wallet)}`);
      if (!res.ok) throw new Error("Failed to fetch quests");
      const data = await res.json();
      setQuests(data.quests);
      setCompletedIds(data.completedIds);
      setTotalPointsEarned(data.totalPointsEarned);
      setProgress(data.progress);
      setDate(data.date);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [wallet]);

  useEffect(() => {
    fetchQuests();
  }, [fetchQuests]);

  const completeQuestionQuest = useCallback(
    async (questId: string, answer: boolean): Promise<CompleteResult | null> => {
      try {
        const res = await fetch("/api/quest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet, questId, answer }),
        });
        const result: CompleteResult = await res.json();

        if (result.success) {
          setCompletedIds((prev) => [...prev, questId]);
          setTotalPointsEarned(result.totalPointsEarned);
          setProgress((prev) => ({
            completed: result.completedCount,
            total: prev.total,
            percentage: Math.round((result.completedCount / prev.total) * 100),
          }));
          setQuests((prev) =>
            prev.map((q) =>
              q.id === questId ? { ...q, completed: true } : q
            )
          );
        }

        return result;
      } catch (e) {
        return null;
      }
    },
    [wallet]
  );

  const completeArcQuest = useCallback(
    async (questId: string, proof?: string): Promise<CompleteResult | null> => {
      try {
        const res = await fetch("/api/quest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet, questId, proof }),
        });
        const result: CompleteResult = await res.json();

        if (result.success) {
          setCompletedIds((prev) => [...prev, questId]);
          setTotalPointsEarned(result.totalPointsEarned);
          setProgress((prev) => ({
            completed: result.completedCount,
            total: prev.total,
            percentage: Math.round((result.completedCount / prev.total) * 100),
          }));
          setQuests((prev) =>
            prev.map((q) =>
              q.id === questId ? { ...q, completed: true } : q
            )
          );
        }

        return result;
      } catch (e) {
        return null;
      }
    },
    [wallet]
  );

  return {
    quests,
    completedIds,
    totalPointsEarned,
    progress,
    date,
    loading,
    error,
    completeQuestionQuest,
    completeArcQuest,
    refresh: fetchQuests,
  };
}
