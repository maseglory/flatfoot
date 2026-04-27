import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { useQuest } from "@/hooks/useQuest";
import { QuestCard } from "@/components/QuestCard";
import { ArcNetworkQuestCard } from "@/components/ArcNetworkQuestCard";

export const Route = createFileRoute("/quests")({
  component: DailyQuestsPage,
});

function DailyQuestsPage() {
  const [wallet, setWallet] = useState<string>("anonymous");
  const [walletConnected, setWalletConnected] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState(false);
  const [filter, setFilter] = useState<"all" | "question" | "arc" | "completed">("all");

  const { quests, completedIds, totalPointsEarned, progress, date, loading, error, completeQuestionQuest, completeArcQuest, refresh } =
    useQuest(wallet);

  async function connectWallet() {
    if (typeof window === "undefined") return;
    const eth = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } }).ethereum;
    if (!eth) {
      alert("No Web3 wallet detected. Install MetaMask to connect.");
      return;
    }
    setConnectingWallet(true);
    try {
      const accounts = await eth.request({ method: "eth_requestAccounts" });
      if (accounts[0]) {
        setWallet(accounts[0]);
        setWalletConnected(true);
      }
    } catch (e) {
      console.error("Wallet connect failed", e);
    } finally {
      setConnectingWallet(false);
    }
  }

  const filteredQuests = quests.filter((q) => {
    if (filter === "completed") return q.completed;
    if (filter === "question") return q.type === "question" && !q.completed;
    if (filter === "arc") return q.type === "arc" && !q.completed;
    return !q.completed;
  });

  const questionQuests = quests.filter((q) => q.type === "question");
  const arcQuests = quests.filter((q) => q.type === "arc");
  const completedQuestionCount = questionQuests.filter((q) => q.completed).length;
  const completedArcCount = arcQuests.filter((q) => q.completed).length;

  return (
    <div className="min-h-screen bg-[#0d0d14] text-white">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-2xl font-bold text-white">Daily Quests</h1>
              <p className="text-sm text-white/40 mt-0.5">
                {date ? new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Loading..."}
              </p>
            </div>
            {!walletConnected ? (
              <button
                onClick={connectWallet}
                disabled={connectingWallet}
                className="text-sm px-4 py-2 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 transition-all disabled:opacity-50"
              >
                {connectingWallet ? "Connecting..." : "Connect Wallet"}
              </button>
            ) : (
              <div className="text-right">
                <div className="text-xs text-green-400 mb-0.5">✓ Connected</div>
                <div className="text-xs text-white/30 font-mono">
                  {wallet.slice(0, 6)}...{wallet.slice(-4)}
                </div>
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
              <span>{progress.completed}/{progress.total} completed</span>
              <span className="text-violet-400 font-medium">+{totalPointsEarned} pts earned</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all duration-500"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
              <div className="text-xl font-bold text-violet-400">{progress.completed}</div>
              <div className="text-xs text-white/40 mt-0.5">Completed</div>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
              <div className="text-xl font-bold text-cyan-400">{completedQuestionCount}/10</div>
              <div className="text-xs text-white/40 mt-0.5">Detections</div>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
              <div className="text-xl font-bold text-amber-400">{completedArcCount}/5</div>
              <div className="text-xs text-white/40 mt-0.5">Arc Tasks</div>
            </div>
          </div>

          {progress.completed === progress.total && progress.total > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-violet-500/20 to-cyan-500/20 border border-violet-500/40 text-center">
              <div className="text-2xl mb-1">🎉</div>
              <div className="font-bold text-white">All quests complete!</div>
              <div className="text-sm text-white/60">Come back tomorrow for new quests</div>
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {(["all", "question", "arc", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-lg transition-all capitalize ${
                filter === f
                  ? "bg-violet-500/30 border border-violet-500/50 text-violet-300"
                  : "bg-white/5 border border-white/10 text-white/40 hover:text-white/60"
              }`}
            >
              {f === "all" && "All Active"}
              {f === "question" && `🧠 Detections (${questionQuests.filter((q) => !q.completed).length})`}
              {f === "arc" && `⚡ Arc Tasks (${arcQuests.filter((q) => !q.completed).length})`}
              {f === "completed" && `✅ Done (${completedIds.length})`}
            </button>
          ))}
        </div>

        {/* Quest list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/40 bg-red-500/5 p-6 text-center">
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={refresh} className="mt-3 text-xs text-white/40 hover:text-white/60">
              Try again
            </button>
          </div>
        ) : filteredQuests.length === 0 ? (
          <div className="text-center py-12 text-white/30">
            <div className="text-3xl mb-2">
              {filter === "completed" ? "📭" : "✨"}
            </div>
            <p className="text-sm">
              {filter === "completed"
                ? "No completed quests yet"
                : "No quests in this category"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQuests.map((quest) => {
              if (quest.type === "arc") {
                return (
                  <ArcNetworkQuestCard
                    key={quest.id}
                    quest={quest}
                    onComplete={completeArcQuest}
                    walletConnected={walletConnected}
                  />
                );
              }
              return (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  onComplete={completeQuestionQuest}
                  walletConnected={walletConnected}
                />
              );
            })}
          </div>
        )}

        {!walletConnected && !loading && (
          <div className="mt-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-center">
            <p className="text-sm text-amber-300/80">
              Connect your wallet to save progress and earn Arc Network rewards
            </p>
            <button
              onClick={connectWallet}
              className="mt-2 text-xs px-4 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-all"
            >
              Connect Wallet
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
