import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-[#0d0d14] text-white flex flex-col">
      {/* Nav */}
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🤖</span>
          <span className="font-bold text-white">Web3 AI Detector</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link
            to="/game"
            className="text-sm text-white/60 hover:text-white transition-colors"
          >
            Play
          </Link>
          <Link
            to="/quests"
            className="text-sm text-white/60 hover:text-white transition-colors"
          >
            Daily Quests
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium mb-6">
            <span>⚡</span> Powered by Arc Network
          </div>

          <h1 className="text-5xl font-bold text-white mb-4 leading-tight">
            Can You Detect
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              AI-Generated Content?
            </span>
          </h1>

          <p className="text-lg text-white/50 mb-4 leading-relaxed">
            Train your instincts across 10 categories. Beat daily quests.
            Earn Arc Network rewards.
          </p>

          <p className="text-sm text-violet-400 mb-10">
            10,000 questions · 15 daily quests · Web3 rewards
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/game"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-violet-500 to-cyan-500 hover:opacity-90 transition-all text-lg"
            >
              Start Playing
            </Link>
            <Link
              to="/quests"
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-white/70 border border-white/10 hover:border-violet-500/40 hover:text-violet-300 transition-all"
            >
              📋 Daily Quests
            </Link>
          </div>
        </div>
      </main>

      {/* Feature grid */}
      <section className="px-4 pb-16 max-w-2xl mx-auto w-full">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: "🧠", label: "10,000 Questions", sub: "10 categories" },
            { icon: "📋", label: "Daily Quests", sub: "15 tasks/day" },
            { icon: "⚡", label: "Arc Network", sub: "5 tasks/day" },
            { icon: "🏆", label: "Leaderboard", sub: "Streak system" },
          ].map((f) => (
            <div
              key={f.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4 text-center"
            >
              <div className="text-2xl mb-2">{f.icon}</div>
              <div className="font-semibold text-sm text-white">{f.label}</div>
              <div className="text-xs text-white/40 mt-0.5">{f.sub}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
