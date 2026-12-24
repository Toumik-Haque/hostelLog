export const NON_VEG_BUT = 'Non-Veg but'
export const FOOD_OPTIONS = ['Veg', 'Non-Veg', NON_VEG_BUT]
export const DONT_EAT_ITEMS = ['Chicken', 'Fish', 'Egg']

// The food choice of a hosteller: one of FOOD_OPTIONS, or '' if not set.
// Older profiles were saved as "Non-Veg" with a Don't Eat list, which now means "Non-Veg but".
export const foodChoice = (person) => {
  const pref = (person?.foodPreference || '').toLowerCase()
  if (!pref) return ''
  if (!pref.includes('non')) return 'Veg'
  return pref === NON_VEG_BUT.toLowerCase() || person.dontEat?.length ? NON_VEG_BUT : 'Non-Veg'
}

// The Don't Eat list only counts for "Non-Veg but"
export const dontEatList = (person) => (foodChoice(person) === NON_VEG_BUT ? person.dontEat || [] : [])

// Items saved on the profile, whatever the current choice is. Used to pre-tick the form.
export const savedDontEat = (person) =>
  DONT_EAT_ITEMS.filter((item) => person?.dontEat?.some((saved) => saved.toLowerCase() === item.toLowerCase()))

// One line for cards, such as "Non-Veg but no Chicken, Fish"
export const foodSummary = (person) => {
  const list = dontEatList(person)
  return list.length ? `${NON_VEG_BUT} no ${list.join(', ')}` : foodChoice(person)
}

export const matchesFoodFilter = (person, filter) => {
  if (!filter) return true
  if (FOOD_OPTIONS.includes(filter)) return foodChoice(person) === filter
  return dontEatList(person).some((item) => `No ${item}` === filter)
}

export const FOOD_FILTERS = [...FOOD_OPTIONS, ...DONT_EAT_ITEMS.map((item) => `No ${item}`)].map((value) => ({ value, text: value }))

// Counts for the overview. The "No ..." ones are part of Non-Veg.
export const foodCounts = (people) => {
  const count = (test) => people.filter(test).length
  return {
    Veg: count((p) => foodChoice(p) === 'Veg'),
    'Non-Veg': count((p) => ['Non-Veg', NON_VEG_BUT].includes(foodChoice(p))),
    ...Object.fromEntries(DONT_EAT_ITEMS.map((item) => [`No ${item}`, count((p) => matchesFoodFilter(p, `No ${item}`))]))
  }
}
