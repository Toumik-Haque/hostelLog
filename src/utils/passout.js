const YEARS_AHEAD = 4

// The current year up to 4 years ahead, for ModernSelect
export const passoutYearOptions = () => {
  const current = new Date().getFullYear()
  return Array.from({ length: YEARS_AHEAD + 1 }, (_, i) => ({ value: current + i, label: String(current + i) }))
}

// The same years, plus any other year saved on a hosteller (such as one that has passed), for FilterBar
export const passoutYearFilters = (people) => {
  const saved = people.map((p) => p.passoutYear).filter(Boolean)
  const years = new Set([...passoutYearOptions().map((o) => o.value), ...saved])
  return [...years].sort((a, b) => a - b).map((year) => ({ value: year, text: String(year) }))
}
