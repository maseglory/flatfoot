import { useState } from "react";
import type { QuestItem } from "@/routes/api.quest";
import type { CompleteResult } from "@/hooks/useQuest";
import {
  getArcTaskById,
  getArcTaskIcon,
  getArcTaskColor,
} from "@/utils/arcNetworkIntegration";

interface ArcNetworkQuestCardProps {
  quest: QuestItem;
  onComplete: (
    questId: string,
    proof?: string
  ) => Promise<CompleteResult | null>;
  walletConnected: boolean;
}

export function ArcNetworkQuestCard({
  quest,
  onComplete,
  walletConnected,
}: ArcNetworkQuestCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [proof, setProof] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);

  const taskId = quest.data.taskId as string;
  const taskType = quest.data.taskType as string;
  const actionUrl = quest.data.actionUrl as string | undefined;
  const instruction = quest.data.instruction as string;
  const xpReward = quest.data.xpReward as number;
  const arcPoints = quest.data.arcPoints as number;
  const estimatedTime = quest.data.estimatedTime as string;
  const tags = quest.data.tags as string[];
  const difficulty = quest.data.difficulty as string;

  const arcTask = getArcTaskById(taskId);
  const icon = arcTask ? getArcTaskIcon(arcTask.type) : "⚡";
  const gradient = arcTask ? getArcTaskColor(arcTask.type) : "from-violet-500 to-purple-500";

  const difficultyColor: Record<string, string> = {
    easy: "text-green-400 bg-green-400/10",
    medium: "text-yellow-400 bg-yellow-400/10",
    hard: "text-red-400 bg-red-400/10",
  };

  async function handleComplete() {
    if (loading) return;
    setLoading(true);
    const res = await onComplete(quest.id, proof || undefined);
    setResult(res);
    setLoading(false);
  }

  if (quest.completed || result?.success) {
    return (
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-xl shrink-0`}
          >
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm">✅</span>
              <span className="font-semibold text-sm text-white truncate">
                {quest.title}
              </span>
            </div>
            <p className="text-xs text-emerald-400 mt-0.5">
              Arc Network task completed
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-emerald-400 font-bold text-sm">
              +{quest.points} pts
            </div>
            <div className="text-xs text-white/40">+{arcPoints} ARC</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border transition-all ${
        expanded
          ? "border-violet-500/60 bg-violet-500/8"
          : "border-white/10 bg-white/5 hover:border-violet-500/30"
      } p-4`}
    >
      {/* Header */}
      <div
        className="flex items-start gap-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div
          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-xl shrink-0`}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-xs px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-medium">
              ARC
            </span>
            <span className="font-semibold text-sm text-white truncate">
              {quest.title}
            </span>
          </div>
          <p className="text-xs text-white/50 leading-relaxed">
            {quest.description}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${difficultyColor[difficulty] || "text-white/60 bg-white/10"}`}
            >
              {difficulty}
            </span>
            <span className="text-xs text-white/40">⏱ {estimatedTime}</span>
            {tags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-xs px-1.5 py-0.5 rounded bg-white/5 text-white/30"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-violet-400 font-bold text-sm">
            +{quest.points} pts
          </div>
          <div className="text-xs text-cyan-400">+{xpReward} XP</div>
          <div className="text-xs text-amber-400">+{arcPoints} ARC</div>
          <div className="text-xs text-white/40 mt-1">
            {expanded ? "▲" : "▼"}
          </div>
        </div>
      </div>

      {/* Expanded instruction */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-white/70 leading-relaxed mb-3">
            <span className="text-white/40 font-medium">Instructions: </span>
            {instruction}
          </p>

          {actionUrl && (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r ${gradient} text-white font-medium mb-3 hover:opacity-90 transition-opacity`}
            >
              Open Arc Network ↗
            </a>
          )}

          {taskType !== "social_follow" && (
            <div className="mb-3">
              <label className="text-xs text-white/40 block mb-1">
                Proof (tx hash, URL, or username)
              </label>
              <input
                type="text"
                value={proof}
                onChange={(e) => setProof(e.target.value)}
                placeholder="0x... or @username or URL"
                className="w-full text-xs px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-violet-500/50"
              />
            </div>
          )}

          {!walletConnected && (
            <p className="text-xs text-amber-400 mb-2">
              ⚠️ Connect your wallet to complete Arc Network tasks
            </p>
          )}

          <button
            onClick={handleComplete}
            disabled={loading || !walletConnected}
            className={`w-full py-2.5 rounded-lg font-semibold text-sm bg-gradient-to-r ${gradient} text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90`}
          >
            {loading ? "Verifying..." : "Mark as Complete"}
          </button>

          <p className="text-xs text-white/30 text-center mt-2">
            Self-reported completion — honor system
          </p>
        </div>
      )}
    </div>
  );
}
