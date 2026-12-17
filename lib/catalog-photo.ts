import ivoryPhotos from './catalog-ivory-photos.json'

const productDirectory = '/images/products/'
const updatedPhotos = new Set(ivoryPhotos)

export function catalogPhotoSource(source: string) {
  if (!source.startsWith(productDirectory)) return source
  const filename = source.slice(productDirectory.length)
  return updatedPhotos.has(filename)
    ? source.replace(/\.(png|webp)$/, '-warm-ivory.webp')
    : source
}
