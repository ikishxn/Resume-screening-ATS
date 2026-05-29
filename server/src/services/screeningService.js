export const computeScreeningResult = (candidateSkills, mustHaveSkills, goodToHaveSkills) => {
  const normalizedCandidate = Array.isArray(candidateSkills)
    ? [...new Set(candidateSkills.map((s) => s.toLowerCase().trim()))]
    : []

  const normalizedMust = Array.isArray(mustHaveSkills)
    ? [...new Set(mustHaveSkills.map((s) => s.toLowerCase().trim()))]
    : []

  const normalizedGood = Array.isArray(goodToHaveSkills)
    ? [...new Set(goodToHaveSkills.map((s) => s.toLowerCase().trim()))]
    : []

  const matchingSkills = normalizedCandidate.filter((s) =>
    normalizedMust.includes(s) || normalizedGood.includes(s),
  )

  const missingMustHaveSkills = normalizedMust.filter(
    (s) => !normalizedCandidate.includes(s),
  )

  const missingGoodToHaveSkills = normalizedGood.filter(
    (s) => !normalizedCandidate.includes(s),
  )

  let score = 0

  if (normalizedMust.length > 0) {
    const matchedMustCount = normalizedMust.length - missingMustHaveSkills.length
    score += (matchedMustCount / normalizedMust.length) * 70
  }

  if (normalizedGood.length > 0) {
    const matchedGoodCount = normalizedGood.length - missingGoodToHaveSkills.length
    score += (matchedGoodCount / normalizedGood.length) * 30
  }

  score -= missingMustHaveSkills.length * 10
  if (score < 0) score = 0
  if (score > 100) score = 100

  return {
    matchScore: Math.round(score),
    matchingSkills,
    missingMustHaveSkills,
    missingGoodToHaveSkills,
  }
}

