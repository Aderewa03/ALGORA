/**
 * Greedy algorithm for 0/1 Knapsack problem
 * Strategy: Sort items by value/weight ratio, take greedily until full.
 * Fast but NOT always optimal — this is the lesson ALGORA demonstrates.
 */

export function greedyKnapsack(items, capacity) {
  const steps = [];

  // Clone items so we never mutate the original input (fair comparison principle)
  const workingItems = items.map(item => ({ ...item }));

  // Step 1: Sort by value-to-weight ratio, highest first
  const sorted = [...workingItems].sort(
    (a, b) => (b.value / b.weight) - (a.value / a.weight)
  );

  steps.push({
    type: 'sort',
    message: 'Sorting treasures by value-to-weight ratio (best deals first)',
    sortedOrder: sorted.map(item => item.id),
  });

  // Step 2: Walk through sorted items, take whatever fits
  const takenIds = [];
  let currentWeight = 0;
  let currentValue = 0;

  for (const item of sorted) {
    // Log that we're now looking at this item
    steps.push({
      type: 'consider',
      itemId: item.id,
      currentWeight,
      currentValue,
      takenIds: [...takenIds],
      message: `Considering ${item.name} (${item.value} gold, ${item.weight}kg)`,
    });

    if (currentWeight + item.weight <= capacity) {
      // It fits — take it
      takenIds.push(item.id);
      currentWeight += item.weight;
      currentValue += item.value;

      steps.push({
        type: 'take',
        itemId: item.id,
        currentWeight,
        currentValue,
        takenIds: [...takenIds],
        message: `Taken! Ratio: ${(item.value / item.weight).toFixed(2)} gold/kg`,
      });
    } else {
      // Doesn't fit — skip it (no backtracking, this is Greedy's weakness)
      steps.push({
        type: 'skip',
        itemId: item.id,
        currentWeight,
        currentValue,
        takenIds: [...takenIds],
        message: `Skipped — won't fit in remaining ${capacity - currentWeight}kg`,
      });
    }
  }

  // Final step — used by the visualizer to show the result screen
  steps.push({
    type: 'done',
    finalValue: currentValue,
    finalWeight: currentWeight,
    takenIds: [...takenIds],
    message: `Done! Collected ${currentValue} gold (${currentWeight}kg used)`,
  });

  return {
    steps,
    finalValue: currentValue,
    finalWeight: currentWeight,
    takenIds,
  };
}