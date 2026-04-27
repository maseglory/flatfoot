# AGENTS.md

Project overview for AI agents working on this codebase.

## Project: Web3 AI Detector Game

An interactive game where players detect AI-generated vs. human-written content, with a daily quest system and Arc Network Web3 integration. Built on TanStack Start, deployed on Netlify.

## Directory Structure

```
src/
├── routes/
│   ├── __root.tsx          # Root HTML shell + head metadata
│   ├── index.tsx           # Landing page (/)
│   ├── game.tsx            # Main gameplay loop (/game)
│   ├── quests.tsx          # Daily quest board (/quests)
│   ├── api.chat.ts         # Legacy AI chat API (from template)
│   ├── api.game.ts         # Game API: GET question, POST answer, GET progress
│   └── api.quest.ts        # Quest API: GET daily quests, POST complete quest
├── components/
│   ├── QuestCard.tsx       # AI detection quest card (expand → answer → result)
│   └── ArcNetworkQuestCard.tsx  # Arc Network task card (expand → proof → complete)
├── hooks/
│   └── useQuest.ts         # Daily quest state management hook
├── utils/
│   ├── questGenerator.ts   # Deterministic 10,000-question generator (no DB)
│   └── arcNetworkIntegration.ts  # Arc Network task definitions + helpers
└── lib/
    ├── ai-hook.ts          # Legacy useAIChat hook
    └── weather-tools.ts    # Legacy weather tool
```

## Key Architectural Decisions

### Deterministic Question Generation
Questions are NOT stored in a database. Instead, `questGenerator.ts` uses a seeded PRNG to deterministically generate questions from embedded content pools. A question ID like `q-4237` always maps to the same question. This eliminates the need for a seed script and allows instant startup.

### Storage: Netlify Blobs Only
All persistent data uses Netlify Blobs. Never use SQLite, local JSON files, or in-memory data structures for persistence.

- Store `game-progress` — user scores/XP/streak keyed by wallet address
- Store `daily-quests` — daily quest completion state keyed by `{date}:{wallet}`

### API Route Pattern
All server routes use TanStack Start's `createServerFileRoute` pattern:
```ts
export const ServerRoute = createServerFileRoute("/api/foo").methods({ GET, POST })
```

### Daily Quest System
- 15 quests/day: 10 detection questions + 5 Arc Network tasks
- Quest set is deterministically generated from the date (same quests for all users on a given day)
- Per-user completion state stored in Netlify Blobs

### Arc Network Tasks
Arc tasks are self-reported (honor system). Users provide a proof string (tx hash, URL, username). The `arcNetworkIntegration.ts` file defines 10 task types; 5 are selected daily by date-seeded deterministic shuffle.

### Wallet Connection
Optional MetaMask/WalletConnect via `window.ethereum`. Falls back to `"anonymous"` if no wallet — progress is still tracked but not linked to a wallet address.

## Coding Conventions

- TypeScript strict mode throughout
- `@/` path alias maps to `src/`
- Tailwind CSS utility classes, dark theme (`#0d0d14` base)
- No `useEffect` for data that can be server-rendered
- API routes never expose `isAI` or `explanation` fields before the user answers

## Question Categories

`social_media`, `news_headlines`, `product_reviews`, `code_snippets`, `scientific_abstracts`, `creative_writing`, `marketing_copy`, `legal_documents`, `support_tickets`, `academic_essays`

1,000 questions per category (indices 0–999 per category, 10 categories = 10,000 total).
