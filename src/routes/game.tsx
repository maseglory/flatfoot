import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useRef } from "react";

export const Route = createFileRoute("/game")({
  component: GamePage,
});

interface QuestionData {
  id: string;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  content: string;
  points: number;
  timeLimit: number;
  total: number;
}

interface AnswerResult {
  correct: boolean;
  isAI: boolean;
  explanation: string;
  pointsEarned: number;
  xpEarned: number;
  newScore: number;
  newStreak: number;
  newLevel: number;
  newXP: number;
}

type GamePhase = "menu" | "question" | "result" | "gameover";

const DIFFICULTY_COLOR = {
  easy: "text-green-400",
  medium: "text-yellow-400",
  hard: "text-red-400",
};

function GamePage() {
  const [phase, setPhase] = useState<GamePhase>("menu");
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionsPlayed, setQuestionsPlayed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [wallet, setWallet] = useState("anonymous");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function fetchQuestion() {
    setLoading(true);
    try {
      const res = await fetch(`/api/game?action=question&wallet=${wallet}`);
      const data: QuestionData = await res.json();
      setQuestion(data);
      setTimeLeft(data.timeLimit);
      setPhase("question");

      clearTimer();
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer(answer: boolean) {
    if (!question || loading) return;
    clearTimer();
    setLoading(true);

    try {
      const res = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          answer,
          wallet,
        }),
      });
      const data: AnswerResult = await res.json();
      setResult(data);
      setScore(data.newScore ?? score + data.pointsEarned);
      setStreak(data.newStreak ?? (data.correct ? streak + 1 : 0));
      setQuestionsPlayed((prev) => prev + 1);
      setPhase("result");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return () => clearTimer();
  }, []);

  function startGame() {
    setScore(0);
    setStreak(0);
    setQuestionsPlayed(0);
    fetchQuestion();
  }

  if (phase === "menu") {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-6xl mb-4">🤖</div>
          <h1 className="text-3xl font-bold text-white mb-2">
            AI Detector Game
          </h1>
          <p className="text-white/50 mb-2">
            Can you tell the difference between AI-generated and human-written content?
          </p>
          <p className="text-xs text-violet-400 mb-8">
            10,000 questions across 10 categories
          </p>

          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: "Easy", points: "10 pts", time: "30s", color: "border-green-500/40 text-green-400" },
              { label: "Medium", points: "20 pts", time: "45s", color: "border-yellow-500/40 text-yellow-400" },
              { label: "Hard", points: "35 pts", time: "60s", color: "border-red-500/40 text-red-400" },
            ].map((d) => (
              <div key={d.label} className={`rounded-xl border bg-white/5 p-3 ${d.color}`}>
                <div className={`font-bold text-sm ${d.color.split(" ")[1]}`}>{d.label}</div>
                <div className="text-xs text-white/40 mt-1">{d.points}</div>
                <div className="text-xs text-white/30">{d.time}</div>
              </div>
            ))}
          </div>

          <button
            onClick={startGame}
            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 transition-all text-lg mb-3"
          >
            Start Playing
          </button>

          <Link
            to="/quests"
            className="block w-full py-3 rounded-xl font-medium text-white/70 border border-white/10 hover:border-violet-500/40 hover:text-violet-300 transition-all text-sm"
          >
            📋 Daily Quests (Arc Network)
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "question" && question) {
    const timePercent = (timeLeft / question.timeLimit) * 100;
    return (
      <div className="min-h-screen bg-[#0d0d14] px-4 py-8">
        <div className="max-w-xl mx-auto">
          {/* HUD */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="text-white/40">Score: </span>
                <span className="text-violet-400 font-bold">{score}</span>
              </div>
              {streak > 1 && (
                <div className="text-sm text-orange-400 font-bold">
                  🔥 {streak}x
                </div>
              )}
            </div>
            <div className="text-sm">
              <span className="text-white/40">Q </span>
              <span className="text-white font-mono">{questionsPlayed + 1}</span>
            </div>
          </div>

          {/* Timer */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-white/40 mb-1">
              <span className={`capitalize ${DIFFICULTY_COLOR[question.difficulty]}`}>
                {question.difficulty}
              </span>
              <span
                className={
                  timeLeft <= 5 ? "text-red-400 font-bold" : "text-white/40"
                }
              >
                {timeLeft}s
              </span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  timeLeft <= 5
                    ? "bg-red-500"
                    : timeLeft <= 15
                    ? "bg-yellow-500"
                    : "bg-violet-500"
                }`}
                style={{ width: `${timePercent}%` }}
              />
            </div>
          </div>

          {/* Category badge */}
          <div className="mb-4">
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/40 capitalize">
              {question.category.replace(/_/g, " ")}
            </span>
          </div>

          {/* Content */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-5 mb-6">
            <p className="text-sm text-white/90 leading-relaxed whitespace-pre-wrap">
              {question.content}
            </p>
          </div>

          <p className="text-center text-white/40 text-sm mb-4">
            Is this content AI-generated or human-written?
          </p>

          {/* Answer buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => submitAnswer(true)}
              disabled={loading || timeLeft === 0}
              className="py-4 rounded-xl font-bold text-base bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 transition-all disabled:opacity-50"
            >
              🤖 AI-Generated
            </button>
            <button
              onClick={() => submitAnswer(false)}
              disabled={loading || timeLeft === 0}
              className="py-4 rounded-xl font-bold text-base bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 transition-all disabled:opacity-50"
            >
              ✍️ Human-Written
            </button>
          </div>

          {timeLeft === 0 && (
            <div className="mt-4 text-center">
              <p className="text-red-400 text-sm mb-2">Time's up!</p>
              <button
                onClick={() => submitAnswer(false)}
                className="text-xs text-white/30 underline"
              >
                Continue anyway
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">{result.correct ? "✅" : "❌"}</div>
          <h2 className="text-2xl font-bold text-white mb-1">
            {result.correct ? "Correct!" : "Wrong!"}
          </h2>
          <p className="text-white/50 text-sm mb-2">
            That was{" "}
            <span className={result.isAI ? "text-rose-400" : "text-blue-400"}>
              {result.isAI ? "AI-generated" : "human-written"}
            </span>
          </p>

          {result.explanation && (
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 mb-6 text-left">
              <p className="text-xs text-white/60 leading-relaxed">
                {result.explanation}
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-lg bg-white/5 border border-white/10 p-3">
              <div className="text-lg font-bold text-violet-400">
                +{result.pointsEarned}
              </div>
              <div className="text-xs text-white/40">Points</div>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-3">
              <div className="text-lg font-bold text-cyan-400">
                {streak > 0 ? `🔥 ${streak}` : streak}
              </div>
              <div className="text-xs text-white/40">Streak</div>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-3">
              <div className="text-lg font-bold text-amber-400">{score}</div>
              <div className="text-xs text-white/40">Total</div>
            </div>
          </div>

          <button
            onClick={fetchQuestion}
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 transition-all mb-3 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Next Question →"}
          </button>

          <Link
            to="/quests"
            className="block text-sm text-white/40 hover:text-violet-300 transition-colors"
          >
            View Daily Quests
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
