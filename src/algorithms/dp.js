/**
 * Dynamic Programming algorithm for 0/1 Knapsack problem
 * Strategy: Build a table of optimal sub-solutions, then backtrack to find which items to take.
 * Slower than Greedy (O(n*W)) but ALWAYS optimal — this is ALGORA's core lesson.
 */

export function dpKnapsack(items, capacity) {
  const steps = [];

  // Clone input — never mutate what we were given (fair comparison principle)
  const workingItems = items.map(item => ({ ...item }));
  const n = workingItems.length;

  // Create the DP table: (n+1) rows × (capacity+1) columns, all zeros
  // dp[i][w] = max value using first i items with capacity w
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));

  steps.push({
    type: 'init',
    tableSize: { rows: n + 1, cols: capacity + 1 },
    message: `Building a ${n + 1}×${capacity + 1} table to explore every combination`,
  });

  // ─── PHASE 1: Fill the table ───
  for (let i = 1; i <= n; i++) {
    const item = workingItems[i - 1]; // items array is 0-indexed, table is 1-indexed

    for (let w = 0; w <= capacity; w++) {
      if (item.weight > w) {
        // Item is too heavy for this capacity — must skip
        dp[i][w] = dp[i - 1][w];

        steps.push({
          type: 'fill',
          row: i,
          col: w,
          value: dp[i][w],
          itemId: item.id,
          decision: 'too-heavy',
          message: `${item.name} too heavy for ${w}kg — carry over ${dp[i - 1][w]}`,
        });
      } else {
        // We have a choice: skip this item OR take it
        const skipValue = dp[i - 1][w];
        const takeValue = dp[i - 1][w - item.weight] + item.value;

        if (takeValue > skipValue) {
          dp[i][w] = takeValue;
          steps.push({
            type: 'fill',
            row: i,
            col: w,
            value: dp[i][w],
            itemId: item.id,
            decision: 'take',
            message: `Taking ${item.name} gives ${takeValue} > skipping (${skipValue})`,
          });
        } else {
          dp[i][w] = skipValue;
          steps.push({
            type: 'fill',
            row: i,
            col: w,
            value: dp[i][w],
            itemId: item.id,
            decision: 'skip',
            message: `Skipping ${item.name} gives ${skipValue} ≥ taking (${takeValue})`,
          });
        }
      }
    }
  }

  // The optimal value is in the bottom-right corner
  const finalValue = dp[n][capacity];

  steps.push({
    type: 'table-complete',
    finalValue,
    message: `Table complete! Optimal value: ${finalValue} gold`,
  });

  // ─── PHASE 2: Backtrack to find which items were taken ───
  // Walk from dp[n][capacity] backwards. At each cell, ask:
  // "Did this value come from taking item i, or from skipping it?"
  const takenIds = [];
  let remainingCapacity = capacity;

  for (let i = n; i > 0; i--) {
    const item = workingItems[i - 1];

    // If dp[i][w] differs from dp[i-1][w], this item must have been taken
    if (dp[i][remainingCapacity] !== dp[i - 1][remainingCapacity]) {
      takenIds.push(item.id);
      remainingCapacity -= item.weight;

      steps.push({
        type: 'backtrack',
        row: i,
        col: remainingCapacity + item.weight,
        itemId: item.id,
        taken: true,
        takenIds: [...takenIds],
        message: `Backtracking: ${item.name} was taken`,
      });
    } else {
      steps.push({
        type: 'backtrack',
        row: i,
        col: remainingCapacity,
        itemId: item.id,
        taken: false,
        takenIds: [...takenIds],
        message: `Backtracking: ${item.name} was skipped`,
      });
    }
  }

  // Calculate final weight by summing taken items
  const finalWeight = workingItems
    .filter(item => takenIds.includes(item.id))
    .reduce((sum, item) => sum + item.weight, 0);

  steps.push({
    type: 'done',
    finalValue,
    finalWeight,
    takenIds: [...takenIds],
    message: `Done! Optimal haul: ${finalValue} gold (${finalWeight}kg used)`,
  });

  return {
    steps,
    finalValue,
    finalWeight,
    takenIds,
    table: dp, // we return the full table so the visualizer can render it
  };
}