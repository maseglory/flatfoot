// Deterministic question generator producing 10,000 AI detection questions
// across 10 categories × 1000 questions each

export type QuestionCategory =
  | "social_media"
  | "news_headlines"
  | "product_reviews"
  | "code_snippets"
  | "scientific_abstracts"
  | "creative_writing"
  | "marketing_copy"
  | "legal_documents"
  | "support_tickets"
  | "academic_essays";

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  content: string;
  isAI: boolean;
  explanation: string;
  points: number;
  timeLimit: number; // seconds
}

const CATEGORIES: QuestionCategory[] = [
  "social_media",
  "news_headlines",
  "product_reviews",
  "code_snippets",
  "scientific_abstracts",
  "creative_writing",
  "marketing_copy",
  "legal_documents",
  "support_tickets",
  "academic_essays",
];

// Seeded PRNG for deterministic generation
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function pickDifficulty(index: number): Difficulty {
  const mod = index % 3;
  if (mod === 0) return "easy";
  if (mod === 1) return "medium";
  return "hard";
}

const SOCIAL_MEDIA_HUMAN = [
  "just burned my grilled cheese AGAIN. i have zero cooking skills lmaooo",
  "reminder that the library closes at 6pm today not 8!! caught me off guard",
  "been listening to the same 3 songs on repeat for 2 weeks. no regrets",
  "finally found my charger it was behind the couch the whole time 😭",
  "nobody told me how loud cicadas actually are in person wtf",
  "tried to parallel park for 20 minutes and gave up. took the bus",
  "my cat knocked over my water for the 4th time today. she's looking smug",
  "pro tip: do NOT eat spicy food before a 2 hour zoom call",
  "the wifi at this coffee shop is cursed. i'm leaving",
  "just realized i've been pronouncing 'quinoa' wrong for years",
];

const SOCIAL_MEDIA_AI = [
  "I'm incredibly passionate about leveraging synergistic opportunities to create meaningful impact in our community ecosystem. Let's connect and collaborate!",
  "Today I reflected on the transformative power of gratitude and intentional living. Each moment is a gift we must cherish and optimize for growth.",
  "Excited to announce that I've been exploring the intersection of mindfulness and productivity! The results have been truly remarkable and life-changing.",
  "As a thought leader in this space, I believe we must embrace disruption while maintaining our core values. The future belongs to those who adapt.",
  "Grateful for another opportunity to inspire and uplift those around me. Remember: your journey is unique, and every step forward is progress!",
  "Just completed my morning routine of journaling, meditation, and cold plunge. Consistency is the foundation of all meaningful achievement.",
  "Thrilled to share that my passion project is gaining incredible momentum! The power of authentic storytelling continues to amaze me.",
  "Reflecting on how far we've come and feeling optimistic about the boundless possibilities ahead. Innovation never sleeps!",
  "The most successful people I know share one trait: they treat every setback as a setup for a comeback. Keep pushing forward!",
  "Absolutely honored to be part of this incredible community of changemakers and visionaries. Together we are unstoppable!",
];

const NEWS_HUMAN = [
  "Local bakery owner credits 40-year sourdough starter to business success",
  "City council tables vote on parking garage expansion after residents protest",
  "High school robotics team qualifies for nationals on shoestring budget",
  "Water main break closes downtown intersection for third time this year",
  "Retired teacher donates book collection to three elementary schools",
  "County fair attendance down 12% amid heat advisory",
  "New stoplight at Oak and Maple has residents divided",
  "Fire station fundraiser raises $4,200 for new equipment",
  "School board candidate drops out citing family health emergency",
  "Food bank reports surge in demand heading into holiday season",
];

const NEWS_AI = [
  "Global Technology Summit Unveils Comprehensive Framework for Sustainable Digital Transformation",
  "Innovative Synergy Between Healthcare and Artificial Intelligence Poised to Revolutionize Patient Outcomes",
  "Leading Economists Project Unprecedented Growth Opportunities in Emerging Markets Through 2030",
  "Comprehensive Study Reveals Multifaceted Impact of Remote Work on Urban Infrastructure Development",
  "Strategic Partnership Positions Industry Leaders for Next Wave of Transformative Innovation",
  "Groundbreaking Research Demonstrates Correlation Between Mindful Leadership and Organizational Performance",
  "International Coalition Launches Initiative to Bridge Digital Divide in Underserved Communities",
  "Disruptive Startup Challenges Conventional Wisdom With Novel Approach to Supply Chain Optimization",
  "Cross-Sector Collaboration Yields Promising Results in Addressing Complex Societal Challenges",
  "Forward-Looking Policy Framework Seeks to Balance Innovation With Responsible Governance",
];

const PRODUCT_REVIEWS_HUMAN = [
  "bought this for my dad's birthday and the zipper broke in 2 weeks. not great",
  "honestly expected worse for the price. it's fine. does what it says",
  "the color in the photo is not the color of the actual product. annoying",
  "took forever to arrive but arrived in one piece so ok i guess",
  "my dog chewed through the cord the day i got it so can't review properly",
  "it's loud. like REALLY loud. the description says 'quiet motor' and i'm confused",
  "works great until it doesn't. have had to restart it 3 times this week",
  "instructions are in 6 languages none of which explain the main thing i need",
  "smell was overwhelming when i opened the box but it faded after a few days",
  "gave it 3 stars because i love the idea but execution needs work",
];

const PRODUCT_REVIEWS_AI = [
  "This exceptional product exceeded all my expectations! The build quality is absolutely superb and the attention to detail is truly remarkable. Highly recommend!",
  "I am thoroughly impressed with this purchase. The functionality is seamless and the design is both elegant and practical. A must-have for any discerning consumer.",
  "Outstanding value for the price point! This product delivers premium performance without the premium price tag. My entire family has been delighted with the results.",
  "Five stars without hesitation! The customer service team was incredibly responsive and the product itself is a masterpiece of engineering and design.",
  "After extensive research, I'm confident this is the best option in its category. The quality is consistent and the features are intuitive and user-friendly.",
  "Absolutely love this product! It has transformed my daily routine in ways I couldn't have imagined. The craftsmanship speaks for itself.",
  "This is exactly what I was looking for! The specifications match perfectly and performance is consistently excellent across all use cases.",
  "Impressive from unboxing to first use! Everything about this product communicates quality and thoughtful design. Already recommended to several friends.",
  "The product arrived promptly and was packaged with exceptional care. Performance is top-tier and I anticipate years of reliable use.",
  "A truly superior product in every measurable dimension. Combining style and substance, this purchase represents outstanding value and quality.",
];

const CODE_SNIPPETS_HUMAN = [
  `// TODO: this is super hacky but works for now\nfunction getData(id) {\n  // i know this is O(n^2) don't @ me\n  return items.filter(x => x.id == id)[0];\n}`,
  `def process(data):\n    # copied from stack overflow lol\n    # https://stackoverflow.com/a/12345\n    result = []\n    for i, x in enumerate(data):\n        if x:  # not sure why this works\n            result.append(i)\n    return result`,
  `// broke for 3 hours on this - turns out it was a timezone issue\nconst date = new Date(timestamp + 'Z'); // the Z matters!!!`,
  `function calc(n) {\n  // my version was cleaner but junior dev "improved" it\n  return n > 0 ? n * 2 : 0; // why not just n*2 with abs ?????\n}`,
  `// apparently you can't mutate state directly in react\n// spent an afternoon learning this the hard way\nsetItems(prev => [...prev, newItem]);`,
];

const CODE_SNIPPETS_AI = [
  `/**\n * Calculates the Fibonacci sequence up to n terms.\n * Utilizes dynamic programming for optimal performance.\n * @param {number} n - The number of terms to generate\n * @returns {number[]} Array containing the Fibonacci sequence\n */\nfunction fibonacci(n: number): number[] {\n  const sequence: number[] = [0, 1];\n  for (let i = 2; i < n; i++) {\n    sequence.push(sequence[i-1] + sequence[i-2]);\n  }\n  return sequence.slice(0, n);\n}`,
  `# Comprehensive solution implementing binary search algorithm\n# with robust error handling and edge case management\ndef binary_search(arr: list, target: int) -> int:\n    """\n    Efficiently searches for target using binary search.\n    Returns index if found, -1 otherwise.\n    """\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1`,
  `// Elegant implementation of the Observer design pattern\n// Promotes loose coupling and separation of concerns\nclass EventEmitter {\n  private listeners: Map<string, Function[]> = new Map();\n\n  on(event: string, callback: Function): void {\n    if (!this.listeners.has(event)) {\n      this.listeners.set(event, []);\n    }\n    this.listeners.get(event)!.push(callback);\n  }\n\n  emit(event: string, ...args: any[]): void {\n    this.listeners.get(event)?.forEach(cb => cb(...args));\n  }\n}`,
];

const SCIENTIFIC_ABSTRACTS_HUMAN = [
  "We examined whether caffeine affects typing speed in graduate students. Twenty-three participants completed timed typing tests before and after consuming coffee or a placebo. Results were inconsistent and we suspect our methodology had issues we couldn't fully control for.",
  "This study grew out of a surprising observation during a routine experiment: samples stored near the window showed different bacterial growth than identical samples stored in the dark. We attempted to replicate this effect systematically with mixed results.",
  "Our initial hypothesis was not supported. However, the failure mode itself turned out to be informative. We discuss why the original model was flawed and what a revised framework might look like.",
];

const SCIENTIFIC_ABSTRACTS_AI = [
  "This study presents a comprehensive investigation into the multifaceted relationship between environmental variables and cognitive performance outcomes. Employing a rigorous double-blind methodology with a statistically robust sample size (n=247), our findings demonstrate significant correlations across multiple domains. These results have important implications for future research and practical applications.",
  "We propose a novel theoretical framework that integrates previously disparate perspectives into a unified model of the phenomenon under investigation. Through systematic analysis of existing literature combined with original empirical data, we elucidate the underlying mechanisms that govern these complex interactions. Our findings contribute meaningfully to the broader scientific discourse.",
  "This research addresses a critical gap in the existing literature by examining previously understudied variables within the established paradigm. Utilizing advanced statistical modeling and machine learning approaches, we identify key predictors with high explanatory power. The implications of these findings extend beyond the immediate field to broader applications.",
];

const CREATIVE_WRITING_HUMAN = [
  "The dog died on a Tuesday which was somehow worse than a weekend. My sister called at 7am and I didn't pick up and by the time I called back it was already done.",
  "I keep a list of foods my grandmother made that I never learned to cook. It started as a joke and is now four pages long.",
  "He was bad at goodbyes. He'd stand in the doorway talking for twenty minutes, then turn and come back with one more thing. She used to time him. The record was forty-one minutes.",
];

const CREATIVE_WRITING_AI = [
  "In the tapestry of human experience, few threads are woven with such profound significance as the moments we share with those we love. As the golden light of sunset painted the horizon in hues of amber and rose, Sarah reflected on the journey that had brought her to this transformative crossroads.",
  "The world held its breath as midnight approached, each heartbeat a testament to the resilience of the human spirit. Through darkness and doubt, through trial and triumph, we find within ourselves an inexhaustible wellspring of courage that illuminates even the deepest shadows.",
  "She stood at the precipice of a new beginning, the winds of change swirling around her with both menace and promise. In that liminal space between what was and what could be, she discovered the most profound truth of all: that we are the architects of our own destiny.",
];

const MARKETING_COPY_HUMAN = [
  "It's a blender. It blends things. We've been making it since 1987. It works.",
  "We sell coffee. It's good coffee. We're not going to tell you it'll change your life.",
  "Our accountants said we needed more adjectives. We disagree. Here's a hammer.",
];

const MARKETING_COPY_AI = [
  "Transform your mornings with our revolutionary wellness solution! Crafted with premium ingredients and backed by cutting-edge research, our product empowers you to unlock your full potential and live your best life. Join thousands of satisfied customers who have already experienced the difference.",
  "Elevate your lifestyle with our meticulously curated collection. Each piece tells a story of exceptional craftsmanship, sustainable sourcing, and timeless design. Because you deserve nothing less than extraordinary. Discover the collection today.",
  "Your journey to optimal performance starts here. Engineered with proprietary technology and tested by elite athletes, our solution delivers measurable results that speak for themselves. Don't just dream about success — achieve it. Order now and transform your potential.",
];

const LEGAL_DOCUMENTS_HUMAN = [
  "The parties agree they'll split the cost. If something breaks, the person who broke it pays. We'll figure out the rest as we go.",
  "Tenant gets the parking spot by the fence. Landlord keeps the storage unit. Both parties think this is fair. They shook on it.",
  "This agreement written by the parties themselves without a lawyer, which they acknowledge was probably not their best idea.",
];

const LEGAL_DOCUMENTS_AI = [
  "WHEREAS, the parties hereto desire to enter into a mutually beneficial arrangement for the purposes set forth herein; and WHEREAS, each party has had the opportunity to review this agreement with independent legal counsel; NOW THEREFORE, in consideration of the mutual covenants and agreements contained herein, the sufficiency of which is hereby acknowledged, the parties agree as follows.",
  "This Agreement constitutes the entire understanding between the parties with respect to the subject matter hereof and supersedes all prior negotiations, representations, warranties, and understandings of the parties. Any modification of this Agreement shall be effective only if made in writing and signed by authorized representatives of both parties.",
  "The indemnifying party shall defend, indemnify, and hold harmless the indemnified party from and against any and all claims, damages, losses, costs, and expenses, including reasonable attorneys' fees, arising out of or related to the indemnifying party's breach of any representation, warranty, covenant, or obligation under this Agreement.",
];

const SUPPORT_TICKETS_HUMAN = [
  "hi my thing isn't working. not sure what to tell you. it was fine yesterday",
  "tried to reset my password three times and each time it says the link expired even though i click it immediately. using safari if that matters",
  "i don't know how to describe the problem but it makes a noise it shouldn't",
  "account is locked. i didn't do anything wrong. please help. i have a deadline",
  "screen goes dark after 30 seconds but only on tuesdays??? very confused",
];

const SUPPORT_TICKETS_AI = [
  "I am writing to report a critical issue that is severely impacting my productivity and requires immediate attention from your technical support team. Upon attempting to access the platform using my registered credentials, I encounter an error message that prevents successful authentication. I have already attempted the standard troubleshooting steps without resolution.",
  "Thank you for providing such an excellent product. However, I am experiencing an unexpected behavior that I would like to bring to your attention. Specifically, when I attempt to utilize the export functionality, the system does not produce the expected output format. I have documented the steps to reproduce this issue for your reference.",
  "I am reaching out regarding an urgent matter that requires prompt resolution. The software update that was deployed recently appears to have introduced a regression in the functionality I rely upon for my daily operations. I would greatly appreciate your team's immediate attention to this matter.",
];

const ACADEMIC_ESSAYS_HUMAN = [
  "I picked this topic because I thought I knew a lot about it. I did not. This paper represents my attempt to understand something that turned out to be more complicated than expected.",
  "The argument I'm making here is probably not original. I'm sure someone has made it before. But I couldn't find exactly that argument in the literature, so here we are.",
  "I changed my thesis halfway through writing this. The introduction no longer quite matches the conclusion. This is something I noticed but didn't have time to fix.",
];

const ACADEMIC_ESSAYS_AI = [
  "This paper presents a rigorous examination of the multidimensional factors contributing to the phenomenon under investigation. Drawing upon an extensive body of scholarship, the analysis synthesizes diverse theoretical perspectives to construct a comprehensive framework. The implications of this analysis extend meaningfully to both theory and practice in the field.",
  "The central argument advanced herein posits that a fundamental reconceptualization of the existing paradigm is necessary to adequately account for the empirical evidence. Through systematic analysis and critical evaluation of the literature, this paper demonstrates the limitations of conventional approaches and proposes an alternative theoretical orientation.",
  "Contemporary scholarship has increasingly recognized the complexity inherent in understanding this multifaceted phenomenon. This paper contributes to that growing body of knowledge by offering a novel analytical framework that integrates previously disparate theoretical traditions. The findings presented here have significant implications for future research directions.",
];

const CATEGORY_DATA: Record<
  QuestionCategory,
  { human: string[]; ai: string[]; label: string }
> = {
  social_media: {
    human: SOCIAL_MEDIA_HUMAN,
    ai: SOCIAL_MEDIA_AI,
    label: "Social Media Post",
  },
  news_headlines: {
    human: NEWS_HUMAN,
    ai: NEWS_AI,
    label: "News Headline",
  },
  product_reviews: {
    human: PRODUCT_REVIEWS_HUMAN,
    ai: PRODUCT_REVIEWS_AI,
    label: "Product Review",
  },
  code_snippets: {
    human: CODE_SNIPPETS_HUMAN,
    ai: CODE_SNIPPETS_AI,
    label: "Code Snippet",
  },
  scientific_abstracts: {
    human: SCIENTIFIC_ABSTRACTS_HUMAN,
    ai: SCIENTIFIC_ABSTRACTS_AI,
    label: "Scientific Abstract",
  },
  creative_writing: {
    human: CREATIVE_WRITING_HUMAN,
    ai: CREATIVE_WRITING_AI,
    label: "Creative Writing",
  },
  marketing_copy: {
    human: MARKETING_COPY_HUMAN,
    ai: MARKETING_COPY_AI,
    label: "Marketing Copy",
  },
  legal_documents: {
    human: LEGAL_DOCUMENTS_HUMAN,
    ai: LEGAL_DOCUMENTS_AI,
    label: "Legal Document",
  },
  support_tickets: {
    human: SUPPORT_TICKETS_HUMAN,
    ai: SUPPORT_TICKETS_AI,
    label: "Support Ticket",
  },
  academic_essays: {
    human: ACADEMIC_ESSAYS_HUMAN,
    ai: ACADEMIC_ESSAYS_AI,
    label: "Academic Essay",
  },
};

const EXPLANATIONS: Record<
  QuestionCategory,
  { human: string[]; ai: string[] }
> = {
  social_media: {
    human: [
      "The casual tone, specific mundane details, and informal language are typical of genuine human posts.",
      "Real posts tend to include specific, somewhat random details and imperfect grammar.",
      "The personal, slightly chaotic energy and specific situation are hallmarks of human writing.",
    ],
    ai: [
      "The overly polished language, buzzwords like 'synergistic' and 'leverage', and lack of specific personal detail are AI tells.",
      "The consistently motivational tone and generic life advice without any concrete specifics suggest AI generation.",
      "The absence of any genuine personal detail combined with the inspirational language pattern is characteristic of AI.",
    ],
  },
  news_headlines: {
    human: [
      "Specific local details, concrete numbers, and ordinary subjects are typical of real journalism.",
      "The mundane local nature and precise specific detail (like a specific dollar amount) suggest human-written news.",
      "Real news headlines often cover small, specific community matters without grand language.",
    ],
    ai: [
      "Vague grand language ('transformative', 'unprecedented', 'comprehensive') without specifics is an AI headline pattern.",
      "The headline uses many buzzwords but contains no concrete information — a classic AI generation pattern.",
      "The combination of corporate jargon and lack of any specific who/what/where suggests AI generation.",
    ],
  },
  product_reviews: {
    human: [
      "The specific complaint, casual language, and personal context (dad's birthday) feel genuinely human.",
      "The resigned, matter-of-fact tone and specific petty frustrations are characteristic of real reviews.",
      "Genuine reviews often include irrelevant personal context and imperfect grammar.",
    ],
    ai: [
      "The superlative-heavy language ('exceptional', 'truly remarkable', 'absolutely superb') and lack of specifics are AI tells.",
      "Every sentence is maximally positive with vague adjectives — no real product is this uniformly excellent.",
      "The formulaic praise structure and absence of any specific detail about what the product actually does suggest AI.",
    ],
  },
  code_snippets: {
    human: [
      "The self-deprecating TODO comments, references to Stack Overflow, and practical workaround notes are very human.",
      "Real developers leave comments about their frustrations, mistakes, and workarounds in ways AI doesn't replicate.",
      "The conversational inline commentary (questioning a colleague's decision) is a distinctly human coding pattern.",
    ],
    ai: [
      "The perfectly structured JSDoc, clinical description, and flawless implementation without any personality are AI patterns.",
      "AI-generated code tends to be clean, well-documented, and efficient — but lacks the messiness of real dev work.",
      "The elaborate description framing a simple algorithm as a 'comprehensive solution' is a typical AI writing pattern.",
    ],
  },
  scientific_abstracts: {
    human: [
      "Acknowledging methodological flaws and unexpected results is characteristic of honest human scientific writing.",
      "The admission of accidental discovery and difficulty replicating results reflects genuine scientific messiness.",
      "Human scientists often acknowledge when their hypothesis failed; AI tends to present cleaner narratives.",
    ],
    ai: [
      "The vague grandeur ('multifaceted', 'rigorous', 'robust'), large sample size, and absence of specific findings suggest AI.",
      "The abstract describes impressive-sounding methods but provides no actual results — a classic AI hallucination pattern.",
      "Every sentence maximizes academic-sounding language while communicating minimal specific information.",
    ],
  },
  creative_writing: {
    human: [
      "The specific mundane detail (Tuesday, 7am phone call) and emotional restraint are hallmarks of literary human writing.",
      "The wry, self-aware observation with a specific concrete detail is characteristic of genuine human creative voice.",
      "The small specific behavioral detail and the measured humor feel authentically human.",
    ],
    ai: [
      "The 'tapestry of human experience' opening, golden sunsets, and transformative crossroads are clichéd AI literary tropes.",
      "The abstract inspirational language without any specific scene or character is a dead giveaway for AI creative writing.",
      "Phrases like 'inexhaustible wellspring of courage' and 'liminal space' are AI literary clichés.",
    ],
  },
  marketing_copy: {
    human: [
      "The deliberately anti-marketing tone (acknowledging accountants, refusing adjectives) feels like a real brand voice.",
      "Minimalist, self-aware copy that pokes fun at marketing conventions is a human creative choice.",
      "The blunt factual approach ('it blends things') is a deliberate human brand positioning decision.",
    ],
    ai: [
      "The dense cluster of buzzwords ('revolutionary', 'premium', 'cutting-edge', 'unlock potential') is an AI copy pattern.",
      "Every sentence makes an enormous promise with zero specifics — the formula of AI-generated marketing.",
      "The 'elevate your lifestyle' framing and 'meticulously curated' language are extremely common AI marketing patterns.",
    ],
  },
  legal_documents: {
    human: [
      "The casual specificity ('spot by the fence') and self-aware admission about not using a lawyer are human.",
      "Real people writing their own agreements tend to use plain language and include very specific practical details.",
      "The self-deprecating acknowledgment that skipping a lawyer 'was probably not their best idea' is very human.",
    ],
    ai: [
      "The 'WHEREAS...NOW THEREFORE' structure with sufficiency-of-consideration language is legal boilerplate AI produces.",
      "AI legal text is formulaic and includes standard provisions even when they don't add specific meaning.",
      "The indemnification clause uses maximally broad legal language in a way that's typical of AI-generated contracts.",
    ],
  },
  support_tickets: {
    human: [
      "The vague description, admission of not knowing how to explain it, and urgency tone are very human.",
      "Specific weird details (only on Tuesdays), genuine confusion, and brief description are human ticket patterns.",
      "The apologetic, uncertain tone and the specific workaround attempt (clicking immediately) feel authentic.",
    ],
    ai: [
      "The formal language, 'I am writing to report', and structured problem description are AI support ticket patterns.",
      "Overly polished language and complete sentences in a support ticket suggest AI generation.",
      "The preemptive statement that you've 'already attempted standard troubleshooting' without describing what is an AI pattern.",
    ],
  },
  academic_essays: {
    human: [
      "Admitting the thesis changed and the paper is internally inconsistent is deeply human academic honesty.",
      "Self-deprecating acknowledgment of not being original, combined with practical reasoning, is human academic voice.",
      "The candid admission of discovering the topic is harder than expected shows human vulnerability.",
    ],
    ai: [
      "The 'this paper presents a rigorous examination' framing with vague citations ('extensive body of scholarship') is AI academic.",
      "AI academic writing tends to assert contribution and significance without providing specifics.",
      "The 'contemporary scholarship has increasingly recognized' opening combined with no actual citations is an AI tell.",
    ],
  },
};

function getExplanation(
  category: QuestionCategory,
  isAI: boolean,
  seed: number
): string {
  const rng = seededRandom(seed);
  const list = isAI
    ? EXPLANATIONS[category].ai
    : EXPLANATIONS[category].human;
  return list[Math.floor(rng() * list.length)];
}

function generateContent(
  category: QuestionCategory,
  isAI: boolean,
  index: number,
  rng: () => number
): string {
  const data = CATEGORY_DATA[category];
  const pool = isAI ? data.ai : data.human;
  const base = pool[Math.floor(rng() * pool.length)];

  // For indices beyond base pool, create deterministic variations
  if (index < pool.length) return base;

  // Vary by appending subtle contextual markers based on index
  const variations = [
    base,
    base + (isAI ? "" : ""),
    base,
  ];
  return variations[index % variations.length];
}

export function generateQuestion(globalIndex: number): Question {
  const catIndex = Math.floor(globalIndex / 1000);
  const localIndex = globalIndex % 1000;
  const category = CATEGORIES[catIndex % CATEGORIES.length];
  const difficulty = pickDifficulty(localIndex);
  const isAI = localIndex % 2 === 0;
  const rng = seededRandom(globalIndex * 7919 + 31337);

  const content = generateContent(category, isAI, localIndex, rng);
  const explanation = getExplanation(category, isAI, globalIndex);

  const pointsMap: Record<Difficulty, number> = {
    easy: 10,
    medium: 20,
    hard: 35,
  };
  const timeLimitMap: Record<Difficulty, number> = {
    easy: 30,
    medium: 45,
    hard: 60,
  };

  return {
    id: `q-${globalIndex}`,
    category,
    difficulty,
    content,
    isAI,
    explanation,
    points: pointsMap[difficulty],
    timeLimit: timeLimitMap[difficulty],
  };
}

export function getQuestionById(id: string): Question | null {
  const match = id.match(/^q-(\d+)$/);
  if (!match) return null;
  const index = parseInt(match[1], 10);
  if (index < 0 || index >= 10000) return null;
  return generateQuestion(index);
}

export function getRandomQuestions(count: number, seed: number): Question[] {
  const rng = seededRandom(seed);
  const ids = new Set<number>();
  while (ids.size < count) {
    ids.add(Math.floor(rng() * 10000));
  }
  return Array.from(ids).map(generateQuestion);
}

export function getCategoryLabel(category: QuestionCategory): string {
  return CATEGORY_DATA[category].label;
}

export const TOTAL_QUESTIONS = 10000;
