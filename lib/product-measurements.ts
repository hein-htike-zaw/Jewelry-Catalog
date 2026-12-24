export function gramWeight(value?: string) {
  const match = value?.trim().match(/^(\d+(?:\.\d+)?)\s*(?:g|grams?)$/i)
  return match && Number(match[1]) > 0 ? `${match[1]} g` : undefined
}
