export type CatalogAttributes = Record<string, string | undefined>
export type CatalogSelections = Record<string, string[]>

export function matchesCatalogAttributes(row: CatalogAttributes, selections: CatalogSelections) {
  return Object.entries(selections).every(([key, values]) =>
    !values.length || (row[key] !== undefined && values.includes(row[key])),
  )
}

export function compatibleCatalogSelections(
  rows: readonly CatalogAttributes[],
  selections: CatalogSelections,
  keys: readonly string[],
): CatalogSelections {
  const supported = Object.fromEntries(keys.flatMap((key) => {
    const values = selections[key]?.filter((value) => rows.some((row) => row[key] === value))
    return values?.length ? [[key, values]] : []
  }))
  const matchingRows = rows.filter((row) => matchesCatalogAttributes(row, supported))
  if (matchingRows.length) {
    return Object.fromEntries(Object.entries(supported).map(([key, values]) => [
      key, values.filter((value) => matchingRows.some((row) => row[key] === value)),
    ]))
  }

  // Keep earlier groups when the destination cannot satisfy the full selection.
  const compatible: CatalogSelections = {}
  let candidates = rows
  for (const key of keys) {
    const values = supported[key]?.filter((value) => candidates.some((row) => row[key] === value))
    if (!values?.length) continue
    compatible[key] = values
    candidates = candidates.filter((row) => matchesCatalogAttributes(row, { [key]: values }))
  }
  return Object.fromEntries(Object.entries(compatible).map(([key, values]) => [
    key, values.filter((value) => candidates.some((row) => row[key] === value)),
  ]))
}
