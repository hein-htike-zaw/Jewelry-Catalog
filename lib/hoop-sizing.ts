export const hoopDiametersMm = [20, 25, 30, 40]
export const hoopThicknessesMm = [2, 3, 4, 5]
export const defaultHoopDimensions = { diameterMm: 25, thicknessMm: 2 }
export const classicHoopsSlug = 'gold-earrings-classic-hoops'

export function hoopReferenceWeight(baseGrams: number, diameterMm: number, thicknessMm: number) {
  const centerDiameter = diameterMm - thicknessMm
  const defaultCenterDiameter = defaultHoopDimensions.diameterMm - defaultHoopDimensions.thicknessMm
  return `${(baseGrams * centerDiameter / defaultCenterDiameter * thicknessMm / defaultHoopDimensions.thicknessMm).toFixed(1)} g`
}

export function classicHoopSizePhoto(diameterMm: number, thicknessMm: number) {
  if (!hoopDiametersMm.includes(diameterMm) || !hoopThicknessesMm.includes(thicknessMm)) return undefined
  if (diameterMm === defaultHoopDimensions.diameterMm && thicknessMm === defaultHoopDimensions.thicknessMm) {
    return `/images/products/${classicHoopsSlug}-front-side-ivory.webp`
  }
  return `/images/products/${classicHoopsSlug}-${diameterMm}mm-${thicknessMm}mm-ivory.webp`
}
