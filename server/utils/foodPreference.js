const NON_VEG_BUT = "Non-Veg but"
const ITEMS = ["Chicken", "Fish", "Egg"]

// Validates a food choice. "Don't Eat" is required for "Non-Veg but" and empty for the others.
// Older clients send "Non-Veg" with a Don't Eat list, which means "Non-Veg but".
export function normalizeFood(foodPreference, dontEat) {
  const sent = Array.isArray(dontEat) ? dontEat.map((d) => String(d).trim().toLowerCase()) : []
  const items = ITEMS.filter((item) => sent.includes(item.toLowerCase()))
  const choice = String(foodPreference || "").trim()

  if (choice === "Veg") return { foodPreference: "Veg", dontEat: [] }
  if (choice === "Non-Veg" && items.length === 0) return { foodPreference: "Non-Veg", dontEat: [] }
  if (choice === "Non-Veg" || choice === NON_VEG_BUT) {
    if (items.length === 0) return { error: "Select at least one item you don't eat" }
    if (items.length === ITEMS.length) return { error: "You don't eat any of the items. Choose Veg instead" }
    return { foodPreference: NON_VEG_BUT, dontEat: items }
  }
  return { error: "Select a valid food preference" }
}

// Counts for the overview cards. A Don't Eat list left on a Veg profile is ignored.
export function countByFood(people) {
  const counts = { Veg: 0, "No Chicken": 0, "No Fish": 0, "No Egg": 0 }
  for (const person of people) {
    const pref = (person.foodPreference || "").toLowerCase()
    if (!pref) continue
    if (!pref.includes("non")) {
      counts.Veg += 1
      continue
    }
    for (const item of ITEMS) if (person.dontEat?.includes(item)) counts[`No ${item}`] += 1
  }
  return counts
}
