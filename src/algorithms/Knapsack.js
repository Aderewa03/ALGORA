export function greedyKnapsack(items, capacity) {
  const startTime = performance.now()
  const steps = []

  const sorted = [...items]
    .map((item, i) => ({ ...item, index: i, ratio: item.value / item.weight }))
    .sort((a, b) => b.ratio - a.ratio)

  let remainingCapacity = capacity
  let totalValue = 0
  let totalWeight = 0
  const selected = []

  for (const item of sorted) {
    steps.push({
      considering: item.index,
      remainingCapacity,
      totalValue,
      action: 'evaluating',
    })

    if (item.weight <= remainingCapacity) {
      selected.push(item.index)
      remainingCapacity -= item.weight
      totalValue += item.value
      totalWeight += item.weight

      steps.push({
        considering: item.index,
        remainingCapacity,
        totalValue,
        action: 'selected',
      })
    } else {
      steps.push({
        considering: item.index,
        remainingCapacity,
        totalValue,
        action: 'skipped',
      })
    }
  }

  const endTime = performance.now()

  return {
    selected,
    totalValue,
    totalWeight,
    steps,
    executionTime: +(endTime - startTime).toFixed(4),
  }
}

export function dpKnapsack(items, capacity) {
  const startTime = performance.now()
  const steps = []
  const n = items.length

  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0))

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1]
    for (let w = 0; w <= capacity; w++) {
      if (item.weight <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - item.weight] + item.value)
      } else {
        dp[i][w] = dp[i - 1][w]
      }

      steps.push({
        row: i,
        col: w,
        value: dp[i][w],
        action: 'filling',
      })
    }
  }

  const selected = []
  let w = capacity
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push(i - 1)
      w -= items[i - 1].weight
    }
  }

  const totalValue = dp[n][capacity]
  const totalWeight = selected.reduce((sum, i) => sum + items[i].weight, 0)
  const endTime = performance.now()

  return {
    selected,
    totalValue,
    totalWeight,
    steps,
    dpTable: dp,
    executionTime: +(endTime - startTime).toFixed(4),
  }
}