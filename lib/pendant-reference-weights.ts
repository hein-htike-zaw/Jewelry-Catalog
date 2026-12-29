/** Display references for pendant designs awaiting a recorded weight. */
const referenceWeights: Readonly<Record<string, string>> = {
  'gold-pendant-beveled-cross': '3.2',
  'gold-pendant-plain-cross': '2.0',
  'gold-pendant-crucifix': '3.6',
  'gold-pendant-saint-christopher': '3.8',
  'gold-pendant-saint-benedict': '3.5',
  'gold-pendant-saint-anthony': '3.4',
  'gold-pendant-jesus-head-sculpted': '3.8',
  'gold-pendant-jesus-head-framed': '4.5',
  'gold-pendant-jesus-two-tone': '4.7',
  'gold-pendant-jesus-two-tone-cz': '5.0',
  'gold-pendant-jesus-face-10k': '3.1',
  'gold-pendant-beveled-cross-10k': '2.4',
}

export function pendantReferenceWeight(slug: string) {
  const grams = referenceWeights[slug]
  return grams ? `${grams}g` : undefined
}
