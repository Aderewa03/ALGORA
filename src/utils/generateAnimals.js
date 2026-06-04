// ============================================
// ALGORA — Animal Array Generator
// Creates random animal data for sorting game
// ============================================

/**
 * Generates a random array of animals with weights
 * @param {number} count - how many animals (5-30)
 * @returns {Array} - e.g. [{ value: 7, label: "7kg" }, ...]
 */
export function generateAnimals(count = 10) {
  const animals = []

  for (let i = 0; i < count; i++) {
    const weight = Math.floor(Math.random() * 50) + 1

    animals.push({
      value: weight,
      label: `${weight}kg`,
    })
  }

  return animals
}

/**
 * Creates a deep copy of an animal array
 * Both algorithms MUST sort the exact same data
 */
export function cloneAnimals(animals) {
  return animals.map(animal => ({ ...animal }))
}