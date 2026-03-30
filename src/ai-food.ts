import type { FoodItem } from './types'

export interface FoodEstimate {
  calories: number
  protein: number
  carbs: number
  fat: number
  items: FoodItem[]
}

/**
 * Estimate macros from a food description.
 * Currently returns mock data. To integrate a real API,
 * replace the body of this function with an API call.
 */
export async function estimateFood(description: string): Promise<FoodEstimate> {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 800))

  return mockEstimate(description)
}

// ------- Mock implementation -------

const FOOD_DB: Record<string, FoodItem> = {
  egg: { name: 'Egg', calories: 90, protein: 7, carbs: 1, fat: 6 },
  eggs: { name: 'Eggs', calories: 90, protein: 7, carbs: 1, fat: 6 },
  toast: { name: 'Toast', calories: 120, protein: 3, carbs: 22, fat: 2 },
  sourdough: { name: 'Sourdough Toast', calories: 130, protein: 4, carbs: 24, fat: 1 },
  butter: { name: 'Butter (1 tbsp)', calories: 100, protein: 0, carbs: 0, fat: 11 },
  coffee: { name: 'Black Coffee', calories: 5, protein: 0, carbs: 1, fat: 0 },
  cream: { name: 'Cream (1 tbsp)', calories: 50, protein: 0, carbs: 1, fat: 5 },
  chicken: { name: 'Chicken Breast (6oz)', calories: 280, protein: 52, carbs: 0, fat: 6 },
  rice: { name: 'Rice (1 cup)', calories: 205, protein: 4, carbs: 45, fat: 1 },
  broccoli: { name: 'Broccoli (1 cup)', calories: 55, protein: 4, carbs: 11, fat: 1 },
  steak: { name: 'Steak (8oz)', calories: 450, protein: 48, carbs: 0, fat: 28 },
  salmon: { name: 'Salmon (6oz)', calories: 350, protein: 40, carbs: 0, fat: 20 },
  avocado: { name: 'Avocado (half)', calories: 160, protein: 2, carbs: 9, fat: 15 },
  banana: { name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0 },
  protein: { name: 'Protein Shake', calories: 160, protein: 30, carbs: 8, fat: 2 },
  shake: { name: 'Protein Shake', calories: 160, protein: 30, carbs: 8, fat: 2 },
  whey: { name: 'Whey Protein', calories: 160, protein: 30, carbs: 8, fat: 2 },
  oatmeal: { name: 'Oatmeal (1 cup)', calories: 300, protein: 10, carbs: 54, fat: 5 },
  oats: { name: 'Oats (1 cup)', calories: 300, protein: 10, carbs: 54, fat: 5 },
  yogurt: { name: 'Greek Yogurt', calories: 130, protein: 15, carbs: 8, fat: 4 },
  peanut: { name: 'Peanut Butter (2 tbsp)', calories: 190, protein: 7, carbs: 7, fat: 16 },
  bacon: { name: 'Bacon (3 strips)', calories: 130, protein: 10, carbs: 0, fat: 10 },
  sandwich: { name: 'Sandwich', calories: 450, protein: 25, carbs: 40, fat: 20 },
  salad: { name: 'Salad', calories: 200, protein: 8, carbs: 15, fat: 12 },
  pasta: { name: 'Pasta (2 cups)', calories: 440, protein: 16, carbs: 86, fat: 3 },
  burger: { name: 'Burger', calories: 550, protein: 30, carbs: 40, fat: 30 },
  pizza: { name: 'Pizza (2 slices)', calories: 570, protein: 24, carbs: 64, fat: 24 },
  taco: { name: 'Tacos (2)', calories: 400, protein: 20, carbs: 36, fat: 20 },
  burrito: { name: 'Burrito', calories: 650, protein: 30, carbs: 70, fat: 28 },
  apple: { name: 'Apple', calories: 95, protein: 0, carbs: 25, fat: 0 },
  milk: { name: 'Milk (1 cup)', calories: 150, protein: 8, carbs: 12, fat: 8 },
  cheese: { name: 'Cheese (1oz)', calories: 110, protein: 7, carbs: 1, fat: 9 },
}

function mockEstimate(description: string): FoodEstimate {
  const lower = description.toLowerCase()
  const items: FoodItem[] = []

  // Try to extract quantities (e.g., "2 eggs", "3 pieces")
  const quantityRegex = /(\d+)\s+([\w]+)/g
  let match: RegExpExecArray | null
  const processed = new Set<string>()

  while ((match = quantityRegex.exec(lower)) !== null) {
    const qty = parseInt(match[1])
    const word = match[2]
    if (FOOD_DB[word] && !processed.has(word)) {
      processed.add(word)
      const base = FOOD_DB[word]
      items.push({
        name: `${base.name} x${qty}`,
        calories: base.calories * qty,
        protein: base.protein * qty,
        carbs: base.carbs * qty,
        fat: base.fat * qty,
      })
    }
  }

  // Match remaining words that weren't part of a quantity
  for (const [key, val] of Object.entries(FOOD_DB)) {
    if (lower.includes(key) && !processed.has(key)) {
      processed.add(key)
      // Skip duplicates (e.g., "eggs" and "egg")
      if (key === 'eggs' && processed.has('egg')) continue
      if (key === 'egg' && processed.has('eggs')) continue
      if (key === 'shake' && processed.has('protein')) continue
      if (key === 'whey' && processed.has('protein')) continue
      items.push({ ...val })
    }
  }

  // If nothing matched, generate a reasonable generic estimate
  if (items.length === 0) {
    const wordCount = description.trim().split(/\s+/).length
    const cals = Math.round(200 + wordCount * 60)
    items.push({
      name: description.length > 40 ? description.slice(0, 37) + '...' : description,
      calories: cals,
      protein: Math.round(cals * 0.2 / 4),
      carbs: Math.round(cals * 0.45 / 4),
      fat: Math.round(cals * 0.35 / 9),
    })
  }

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  return { ...totals, items }
}
