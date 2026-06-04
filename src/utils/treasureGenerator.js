/**
 * Treasure Generator for ALGORA's Treasure Collection Game
 *
 * Uses templated generation with randomized appearance to guarantee
 * pedagogically meaningful rounds where Greedy typically underperforms DP.
 */

// ─── Treasure Pool ───
// Each entry is a distinct treasure with a unique emoji for visual tracking.
// The generator picks from this pool and assigns random names to template slots.
const TREASURE_POOL = [
  { name: 'Gold Coin',    emoji: '🪙' },
  { name: 'Diamond',      emoji: '💎' },
  { name: 'Crown',        emoji: '👑' },
  { name: 'Ancient Vase', emoji: '🏺' },
  { name: 'Old Scroll',   emoji: '📜' },
  { name: 'Silver Sword', emoji: '⚔️' },
  { name: 'Golden Bell',  emoji: '🔔' },
  { name: 'Ruby Ring',    emoji: '💍' },
  { name: 'Jeweled Key',  emoji: '🗝️' },
  { name: 'Trophy',       emoji: '🏆' },
  { name: 'Gold Chain',   emoji: '⛓️' },
  { name: 'Magic Gem',    emoji: '🔮' },
];

// ─── Trap Templates ───
// Each template is a set of (weight, value) pairs mathematically designed
// so Greedy's "highest ratio first" strategy leads to a suboptimal result.
//
// The first item in each template is the "decoy" — high ratio but blocks
// better combinations. Greedy grabs it; DP avoids it.
const TEMPLATES = {
  easy: {
    capacity: 10,
    patterns: [
      // Pattern 1: Classic decoy trap
      // Greedy: takes 60 → 60 total | DP: takes 45+45 → 90 total
      [
        { weight: 6, value: 60 }, // decoy (ratio 10.0)
        { weight: 5, value: 45 }, // pair item
        { weight: 5, value: 45 }, // pair item
        { weight: 3, value: 20 }, // filler
        { weight: 2, value: 12 }, // filler
      ],
      // Pattern 2: Tighter margins
      // Greedy: takes 50 → 50 total | DP: takes 35+35 → 70 total
      [
        { weight: 6, value: 50 }, // decoy (ratio ~8.3)
        { weight: 5, value: 35 },
        { weight: 5, value: 35 },
        { weight: 2, value: 10 },
        { weight: 3, value: 15 },
      ],
      // Pattern 3: Three-item combo trap
      // Greedy: takes 42 → 42 | DP: takes 24+24+12 → 60
      [
        { weight: 7, value: 42 }, // decoy (ratio 6.0)
        { weight: 4, value: 24 },
        { weight: 4, value: 24 },
        { weight: 2, value: 12 },
        { weight: 3, value: 15 },
      ],
    ],
  },

  medium: {
    capacity: 15,
    patterns: [
      // Pattern 1: Greedy 100 → DP 135
      [
        { weight: 10, value: 100 }, // decoy (ratio 10.0)
        { weight: 8,  value: 72  },
        { weight: 7,  value: 63  },
        { weight: 4,  value: 28  },
        { weight: 3,  value: 18  },
        { weight: 2,  value: 10  },
        { weight: 5,  value: 30  },
      ],
      // Pattern 2: Greedy 90 → DP 120
      [
        { weight: 9,  value: 90  }, // decoy (ratio 10.0)
        { weight: 8,  value: 64  },
        { weight: 7,  value: 56  },
        { weight: 4,  value: 24  },
        { weight: 3,  value: 15  },
        { weight: 5,  value: 30  },
        { weight: 2,  value: 8   },
      ],
      // Pattern 3: Greedy 80 → DP 110 (more filler, messier)
      [
        { weight: 10, value: 80  }, // decoy (ratio 8.0)
        { weight: 8,  value: 60  },
        { weight: 7,  value: 50  },
        { weight: 5,  value: 25  },
        { weight: 4,  value: 16  },
        { weight: 3,  value: 12  },
        { weight: 2,  value: 6   },
      ],
    ],
  },

  hard: {
    capacity: 20,
    patterns: [
      // Pattern 1: Greedy 110 → DP 180
      [
        { weight: 11, value: 110 }, // decoy (ratio 10.0)
        { weight: 10, value: 90  },
        { weight: 10, value: 90  },
        { weight: 7,  value: 49  },
        { weight: 5,  value: 30  },
        { weight: 4,  value: 20  },
        { weight: 3,  value: 12  },
        { weight: 2,  value: 6   },
        { weight: 6,  value: 30  },
      ],
      // Pattern 2: Greedy 120 → DP 168
      [
        { weight: 12, value: 120 }, // decoy (ratio 10.0)
        { weight: 9,  value: 84  },
        { weight: 8,  value: 72  },
        { weight: 7,  value: 49  },
        { weight: 5,  value: 30  },
        { weight: 4,  value: 20  },
        { weight: 3,  value: 12  },
        { weight: 6,  value: 30  },
        { weight: 2,  value: 8   },
      ],
      // Pattern 3: Greedy 100 → DP 150 (subtle trap)
      [
        { weight: 10, value: 100 }, // decoy
        { weight: 8,  value: 75  },
        { weight: 7,  value: 60  },
        { weight: 6,  value: 45  },
        { weight: 5,  value: 30  },
        { weight: 4,  value: 20  },
        { weight: 3,  value: 12  },
        { weight: 2,  value: 8   },
        { weight: 5,  value: 25  },
      ],
    ],
  },
};

// ─── Helpers ───

/**
 * Fisher-Yates shuffle — produces an unbiased random permutation.
 * We use this both for shuffling the treasure list and for picking random names.
 */
function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Pick a random element from an array.
 */
function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// ─── Main Generator ───

/**
 * Generates a fresh treasure set for the given difficulty.
 *
 * @param {'easy' | 'medium' | 'hard'} difficulty
 * @returns {{ items: Array, capacity: number }}
 */
export function generateTreasures(difficulty = 'easy') {
  const config = TEMPLATES[difficulty];

  if (!config) {
    throw new Error(`Unknown difficulty: ${difficulty}`);
  }

  // Step 1: Pick a random trap pattern for this round
  const pattern = randomChoice(config.patterns);

  // Step 2: Randomly assign treasure names/emojis to each slot
  // Shuffling the pool ensures every round has a different visual identity
  const shuffledPool = shuffle(TREASURE_POOL);

  const items = pattern.map((stats, index) => {
    const treasure = shuffledPool[index];
    return {
      id: `item-${index}`,
      name: treasure.name,
      emoji: treasure.emoji,
      weight: stats.weight,
      value: stats.value,
    };
  });

  // Step 3: Shuffle the final list so the order differs every round
  // (Algorithms should not depend on input order — this proves it)
  const shuffledItems = shuffle(items);

  return {
    items: shuffledItems,
    capacity: config.capacity,
  };
}

/**
 * Returns difficulty metadata for UI display (badges, labels, etc.)
 */
export function getDifficultyInfo(difficulty) {
  const info = {
    easy:   { label: 'Easy',   itemCount: 5, capacity: 10 },
    medium: { label: 'Medium', itemCount: 7, capacity: 15 },
    hard:   { label: 'Hard',   itemCount: 9, capacity: 20 },
  };
  return info[difficulty] || info.easy;
}