const YEARS_AHEAD = 4

// Validates a passout year: the current year up to 4 years ahead.
// The year already saved on the profile stays valid, so older profiles can still be edited.
export function normalizePassoutYear(value, saved) {
  const year = Number(value ?? saved)
  const current = new Date().getFullYear()
  if (year && year === saved) return { passoutYear: year }
  if (Number.isInteger(year) && year >= current && year <= current + YEARS_AHEAD) return { passoutYear: year }
  return { error: "Select a valid passout year" }
}
