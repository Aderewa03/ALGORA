export function bubbleSort(inputArray) {
  const array = [...inputArray]
  const steps = []
  let comparisons = 0
  let swaps = 0

  const startTime = performance.now()

  for (let i = 0; i < array.length; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      comparisons++

      steps.push({
        array: [...array],
        comparing: [j, j + 1],
        swapping: null,
        sorted: Array.from({ length: i }, (_, k) => array.length - 1 - k),
      })

      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]]
        swaps++

        steps.push({
          array: [...array],
          comparing: null,
          swapping: [j, j + 1],
          sorted: Array.from({ length: i }, (_, k) => array.length - 1 - k),
        })
      }
    }
  }

  const endTime = performance.now()

  return {
    finalArray: array,
    steps,
    comparisons,
    swaps,
    executionTime: +(endTime - startTime).toFixed(4),
  }
}