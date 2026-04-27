# Web3 AI Detector Game

An interactive browser game where players identify whether content is AI-generated or human-written, with a daily quest system tied to Arc Network Web3 tasks.

## What It Does

- **10,000 AI detection questions** across 10 content categories (social media, news, code, reviews, creative writing, etc.)
- **Daily quest system** with 15 tasks per day: 10 detection challenges + 5 Arc Network tasks
- **Arc Network integration** with on-chain and social tasks (bridging, staking, governance, social follows, NFT minting)
- **Web3 wallet support** via MetaMask / WalletConnect for progress persistence and reward tracking
- **Streak & XP system** that tracks performance and levels up players
- **Persistent progress** stored in Netlify Blobs, keyed by wallet address

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Storage | Netlify Blobs |
| Language | TypeScript 5.7 (strict mode) |
| Deployment | Netlify |

## Routes

| URL | Description |
|-----|-------------|
| `/` | Landing page with feature overview |
| `/game` | Main gameplay loop — single-question detection game |
| `/quests` | Daily quest board with filtering and Arc Network tasks |

## Running Locally

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:3000`. For full Netlify feature support (Blobs, etc.) use:

```bash
netlify dev
```

This starts on port `8888` with local emulation of all Netlify platform features.

## Environment Variables

No environment variables are required for the core game. The existing AI chat feature (from the original template) uses:

```
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
GOOGLE_GENERATIVE_AI_API_KEY=...
```

## Question Generation

Questions are generated deterministically from embedded content pools — no database seeding is required. The generator produces consistent questions from a seed, ensuring each `question ID` always maps to the same content. This approach means:

- Zero startup time (no seed script needed)
- Consistent question IDs for progress tracking
- 10,000 unique question IDs (`q-0` through `q-9999`)
