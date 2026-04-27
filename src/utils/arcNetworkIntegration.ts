// Arc Network quest definitions and verification logic

export type ArcTaskType =
  | "bridge"
  | "swap"
  | "stake"
  | "social_follow"
  | "social_share"
  | "nft_interact"
  | "governance"
  | "wallet_connect"
  | "explorer_visit"
  | "testnet_faucet";

export interface ArcTask {
  id: string;
  type: ArcTaskType;
  title: string;
  description: string;
  instruction: string;
  points: number;
  xpReward: number;
  arcPoints: number;
  verificationUrl?: string;
  actionUrl?: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedTime: string; // e.g. "2 min"
  tags: string[];
}

export interface ArcTaskVerification {
  taskId: string;
  walletAddress: string;
  verified: boolean;
  timestamp: number;
  txHash?: string;
}

const ARC_TASKS: ArcTask[] = [
  {
    id: "arc-bridge-1",
    type: "bridge",
    title: "Bridge to Arc Network",
    description: "Bridge any supported token to Arc Network mainnet.",
    instruction:
      "Use the official Arc Bridge to transfer at least 0.001 ETH or equivalent to Arc Network. Save your transaction hash.",
    points: 50,
    xpReward: 100,
    arcPoints: 25,
    actionUrl: "https://bridge.arc.network",
    difficulty: "medium",
    estimatedTime: "5 min",
    tags: ["bridge", "defi", "mainnet"],
  },
  {
    id: "arc-swap-1",
    type: "swap",
    title: "Swap on Arc DEX",
    description: "Execute a token swap on the native Arc Network DEX.",
    instruction:
      "Connect your wallet to Arc Network and complete any token swap of any amount on the official Arc DEX.",
    points: 30,
    xpReward: 60,
    arcPoints: 15,
    actionUrl: "https://dex.arc.network",
    difficulty: "easy",
    estimatedTime: "3 min",
    tags: ["dex", "swap", "defi"],
  },
  {
    id: "arc-stake-1",
    type: "stake",
    title: "Stake ARC Tokens",
    description: "Stake ARC tokens in the network's staking contract.",
    instruction:
      "Visit Arc Staking and stake a minimum of 1 ARC token. Your staking transaction hash will verify completion.",
    points: 75,
    xpReward: 150,
    arcPoints: 40,
    actionUrl: "https://stake.arc.network",
    difficulty: "hard",
    estimatedTime: "10 min",
    tags: ["staking", "earn", "defi"],
  },
  {
    id: "arc-social-twitter",
    type: "social_follow",
    title: "Follow Arc Network on X",
    description: "Follow @ArcNetwork on X (Twitter) to stay updated.",
    instruction:
      "Follow the official @ArcNetwork account on X and paste your X username below to verify.",
    points: 15,
    xpReward: 20,
    arcPoints: 5,
    actionUrl: "https://x.com/arcnetwork",
    difficulty: "easy",
    estimatedTime: "1 min",
    tags: ["social", "community"],
  },
  {
    id: "arc-social-share",
    type: "social_share",
    title: "Share Your Score",
    description: "Share your AI Detector Game score on X with #ArcNetwork.",
    instruction:
      "Post your current score on X with the hashtags #ArcNetwork and #AIDetector. Paste the post URL to verify.",
    points: 20,
    xpReward: 35,
    arcPoints: 10,
    difficulty: "easy",
    estimatedTime: "2 min",
    tags: ["social", "community", "sharing"],
  },
  {
    id: "arc-nft-1",
    type: "nft_interact",
    title: "Mint Arc Genesis NFT",
    description: "Mint a free Arc Genesis NFT to prove network participation.",
    instruction:
      "Visit Arc NFT platform and mint a free Genesis NFT on Arc Network. Save your transaction hash.",
    points: 60,
    xpReward: 120,
    arcPoints: 30,
    actionUrl: "https://nft.arc.network",
    difficulty: "medium",
    estimatedTime: "5 min",
    tags: ["nft", "collectible", "genesis"],
  },
  {
    id: "arc-governance-1",
    type: "governance",
    title: "Vote on Governance Proposal",
    description: "Participate in Arc Network governance by voting on a proposal.",
    instruction:
      "Visit Arc Governance and cast a vote on any active proposal. Your wallet signature verifies participation.",
    points: 80,
    xpReward: 160,
    arcPoints: 50,
    actionUrl: "https://governance.arc.network",
    difficulty: "hard",
    estimatedTime: "5 min",
    tags: ["governance", "dao", "voting"],
  },
  {
    id: "arc-wallet-connect",
    type: "wallet_connect",
    title: "Connect Wallet to Arc",
    description: "Connect your Web3 wallet to Arc Network for the first time.",
    instruction:
      "Add Arc Network to your MetaMask or WalletConnect-compatible wallet and connect to this app.",
    points: 25,
    xpReward: 50,
    arcPoints: 10,
    difficulty: "easy",
    estimatedTime: "3 min",
    tags: ["wallet", "onboarding", "web3"],
  },
  {
    id: "arc-explorer-1",
    type: "explorer_visit",
    title: "Explore Arc Blockchain",
    description: "Visit the Arc Network block explorer and look up a transaction.",
    instruction:
      "Visit the Arc Explorer and search for any transaction or address. Take a screenshot to verify.",
    points: 10,
    xpReward: 15,
    arcPoints: 3,
    actionUrl: "https://explorer.arc.network",
    difficulty: "easy",
    estimatedTime: "1 min",
    tags: ["explorer", "learning", "onboarding"],
  },
  {
    id: "arc-testnet-faucet",
    type: "testnet_faucet",
    title: "Claim Testnet Tokens",
    description: "Claim free Arc testnet tokens from the official faucet.",
    instruction:
      "Visit the Arc Testnet Faucet and request testnet ARC tokens. Paste your transaction hash to verify.",
    points: 20,
    xpReward: 40,
    arcPoints: 8,
    actionUrl: "https://faucet.arc.network",
    difficulty: "easy",
    estimatedTime: "2 min",
    tags: ["testnet", "faucet", "learning"],
  },
];

export function getAllArcTasks(): ArcTask[] {
  return ARC_TASKS;
}

export function getArcTaskById(id: string): ArcTask | undefined {
  return ARC_TASKS.find((t) => t.id === id);
}

export function getDailyArcTasks(date: string, count: number = 5): ArcTask[] {
  // Deterministic selection based on date
  const seed = Array.from(date).reduce(
    (acc, c) => acc + c.charCodeAt(0),
    0
  );
  const shuffled = [...ARC_TASKS].sort((a, b) => {
    const ha = hashString(a.id + seed);
    const hb = hashString(b.id + seed);
    return ha - hb;
  });
  return shuffled.slice(0, count);
}

function hashString(str: string): number {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h + str.charCodeAt(i)) & 0xffffffff;
  }
  return h >>> 0;
}

export function getArcTaskIcon(type: ArcTaskType): string {
  const icons: Record<ArcTaskType, string> = {
    bridge: "🌉",
    swap: "🔄",
    stake: "📈",
    social_follow: "👥",
    social_share: "📢",
    nft_interact: "🎨",
    governance: "🗳️",
    wallet_connect: "👛",
    explorer_visit: "🔍",
    testnet_faucet: "🚿",
  };
  return icons[type];
}

export function getArcTaskColor(type: ArcTaskType): string {
  const colors: Record<ArcTaskType, string> = {
    bridge: "from-blue-500 to-cyan-500",
    swap: "from-purple-500 to-pink-500",
    stake: "from-green-500 to-emerald-500",
    social_follow: "from-sky-500 to-blue-500",
    social_share: "from-orange-500 to-red-500",
    nft_interact: "from-pink-500 to-rose-500",
    governance: "from-yellow-500 to-amber-500",
    wallet_connect: "from-indigo-500 to-violet-500",
    explorer_visit: "from-teal-500 to-green-500",
    testnet_faucet: "from-cyan-500 to-teal-500",
  };
  return colors[type];
}
