import { useState } from "react";
import type { QuestItem } from "@/routes/api.quest";
import type { CompleteResult } from "@/hooks/useQuest";

interface QuestCardProps {
  quest: QuestItem;
  onComplete: (
    questId: string,
    answer: boolean
  ) => Promise<CompleteResult | null>;
  walletConnected: boolean;
}

export function QuestCard({ quest, onComplete, walletConnected }: QuestCardProps) {
  const [phase, setPhase] = useState<"idle" | "answering" | "result">("idle");
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerActive, setTimerActive] = useState(false);

  const categoryLabel =
    (quest.data.category as string)?.replace(/_/g, " ") || "";
  const difficulty = quest.data.difficulty as string;
  const content = quest.data.content as string;
  const timeLimit = (quest.data.timeLimit as number) || 30;

  const difficultyColor: Record<string, string> = {
    easy: "text-green-400 bg-green-400/10",
    medium: "text-yellow-400 bg-yellow-400/10",
    hard: "text-red-400 bg-red-400/10",
  };

  function startQuest() {
    setPhase("answering");
    setTimeLeft(timeLimit);
    setTimerActive(true);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  async function handleAnswer(answer: boolean) {
    if (loading) return;
    setLoading(true);
    setTimerActive(false);
    const res = await onComplete(quest.id, answer);
    setResult(res);
    setPhase("result");
    setLoading(false);
  }

  if (quest.completed || phase === "result") {
    const wasCorrect = result?.correct ?? quest.completed;
    return (
      <div
        className={`rounded-xl border p-4 transition-all ${
          wasCorrect
            ? "border-green-500/40 bg-green-500/5"
            : "border-red-500/40 bg-red-500/5"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{wasCorrect ? "✅" : "❌"}</span>
              <span className="font-semibold text-sm text-white truncate">
                {quest.title}
              </span>
            </div>
            {result?.explanation && (
              <p className="text-xs text-white/60 leading-relaxed mt-2">
                {result.explanation}
              </p>
            )}
            {quest.completed && !result && (
              <p className="text-xs text-green-400 mt-1">Completed earlier today</p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <div className="text-green-400 font-bold text-sm">
              +{wasCorrect ? quest.points : 0} pts
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "answering") {
    return (
      <div className="rounded-xl border border-violet-500/40 bg-violet-500/5 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${difficultyColor[difficulty] || "text-white/60 bg-white/10"}`}
            >
              {difficulty}
            </span>
            <span className="text-xs text-white/40 capitalize">{categoryLabel}</span>
          </div>
          {timeLeft !== null && (
            <span
              className={`text-sm font-mono font-bold ${
                timeLeft <= 5 ? "text-red-400" : "text-white/60"
              }`}
            >
              {timeLeft}s
            </span>
          )}
        </div>

        <div className="mb-4 p-3 rounded-lg bg-white/5 border border-white/10">
          <p className="text-sm text-white/90 leading-relaxed whitespace-pre-wrap">
            {content}
          </p>
        </div>

        <p className="text-xs text-white/50 mb-3 text-center">
          Is this content AI-generated or written by a human?
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleAnswer(true)}
            disabled={loading || timeLeft === 0}
            className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 transition-all disabled:opacity-50"
          >
            🤖 AI-Generated
          </button>
          <button
            onClick={() => handleAnswer(false)}
            disabled={loading || timeLeft === 0}
            className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 transition-all disabled:opacity-50"
          >
            ✍️ Human-Written
          </button>
        </div>

        {timeLeft === 0 && (
          <p className="text-center text-red-400 text-xs mt-2">Time's up!</p>
        )}
      </div>
    );
  }

  // Idle state
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 hover:border-violet-500/40 hover:bg-violet-500/5 transition-all p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm">🧠</span>
            <span className="font-semibold text-sm text-white truncate">
              {quest.title}
            </span>
          </div>
          <p className="text-xs text-white/50 mb-2">{quest.description}</p>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${difficultyColor[difficulty] || "text-white/60 bg-white/10"}`}
            >
              {difficulty}
            </span>
            <span className="text-xs text-white/40">⏱ {timeLimit}s</span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-violet-400 font-bold text-sm mb-2">
            +{quest.points} pts
          </div>
          <button
            onClick={startQuest}
            disabled={!walletConnected}
            className="text-xs px-3 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Start
          </button>
        </div>
      </div>
    </div>
  );
}
