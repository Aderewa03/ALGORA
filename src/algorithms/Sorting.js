// ============================================
// ALGORA — Sorting Algorithm Engine
// Bubble Sort vs Quick Sort
// Returns steps for visualization + metrics
// ============================================

/**
 * Bubble Sort
 * Compares adjacent elements, swaps if out of order
 * Time: O(n²) average/worst | Space: O(1)
 */
export function bubbleSort(inputArray) {
  const arr = inputArray.map((item, i) => ({ ...item, originalIndex: i }))
  const steps = []
  let comparisons = 0
  let swaps = 0
  const n = arr.length

  const startTime = performance.now()

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++

      // Record comparison step
      steps.push({
        type: 'compare',
        indices: [j, j + 1],
        array: arr.map(item => ({ ...item })),
      })

      if (arr[j].value > arr[j + 1].value) {
        // Swap
        ;[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
        swaps++

        // Record swap step
        steps.push({
          type: 'swap',
          indices: [j, j + 1],
          array: arr.map(item => ({ ...item })),
        })
      }
    }

    // Mark the last sorted element
    steps.push({
      type: 'sorted',
      indices: [n - i - 1],
      array: arr.map(item => ({ ...item })),
    })
  }

  // Mark first element as sorted too
  steps.push({
    type: 'sorted',
    indices: [0],
    array: arr.map(item => ({ ...item })),
  })

  const endTime = performance.now()

  return {
    steps,
    comparisons,
    swaps,
    executionTime: endTime - startTime,
    sortedArray: arr,
  }
}

/**
 * Quick Sort
 * Picks pivot, partitions array, recurses
 * Time: O(n log n) average | Space: O(log n)
 */
export function quickSort(inputArray) {
  const arr = inputArray.map((item, i) => ({ ...item, originalIndex: i }))
  const steps = []
  let comparisons = 0
  let swaps = 0

  const startTime = performance.now()

  function partition(low, high) {
    const pivot = arr[high]

    // Show which element is the pivot
    steps.push({
      type: 'pivot',
      indices: [high],
      array: arr.map(item => ({ ...item })),
    })

    let i = low - 1

    for (let j = low; j < high; j++) {
      comparisons++

      steps.push({
        type: 'compare',
        indices: [j, high],
        array: arr.map(item => ({ ...item })),
      })

      if (arr[j].value <= pivot.value) {
        i++
        if (i !== j) {
          ;[arr[i], arr[j]] = [arr[j], arr[i]]
          swaps++

          steps.push({
            type: 'swap',
            indices: [i, j],
            array: arr.map(item => ({ ...item })),
          })
        }
      }
    }

    // Place pivot in correct position
    if (i + 1 !== high) {
      ;[arr[i + 1], arr[high]] = [arr[high], arr[i + 1]]
      swaps++

      steps.push({
        type: 'swap',
        indices: [i + 1, high],
        array: arr.map(item => ({ ...item })),
      })
    }

    // Mark pivot as sorted
    steps.push({
      type: 'sorted',
      indices: [i + 1],
      array: arr.map(item => ({ ...item })),
    })

    return i + 1
  }

  function sort(low, high) {
    if (low < high) {
      const pivotIndex = partition(low, high)
      sort(low, pivotIndex - 1)
      sort(pivotIndex + 1, high)
    } else if (low === high) {
      // Single element is already sorted
      steps.push({
        type: 'sorted',
        indices: [low],
        array: arr.map(item => ({ ...item })),
      })
    }
  }

  sort(0, arr.length - 1)

  const endTime = performance.now()

  return {
    steps,
    comparisons,
    swaps,
    executionTime: endTime - startTime,
    sortedArray: arr,
  }
}