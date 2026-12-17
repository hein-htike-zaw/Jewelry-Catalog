const { test } = require('node:test')
const assert = require('node:assert/strict')
const { weddingBandVariants, defaultWeddingBandVariant, selectBandVariant } = require('../lib/wedding-band-variants.ts')
const { weddingBandProfile, renderWeddingBand, studioResolution } = require('../lib/wedding-band-studio.ts')

const variants = weddingBandVariants('classic-domed')
const variant = (color, widthMm, sizeUs) => variants.find((row) =>
  row.color === color && row.widthMm === widthMm && row.sizeUs === sizeUs)

test('all 48 combinations have stable IDs and render at a fixed resolution', () => {
  assert.equal(variants.length, 48)
  assert.equal(new Set(variants.map((row) => row.id)).size, 48)
  for (const row of variants) {
    const image = renderWeddingBand(row)
    assert.equal(image.length, studioResolution ** 2 * 4)
  }
})

test('size changes bore diameter while width changes the axial profile', () => {
  const sizes = [5, 6, 7].map((size) => variant('Yellow', 3, size))
  assert.deepEqual(sizes.map((row) => row.diameterMm), [15.7, 16.5, 17.3])
  assert.deepEqual(sizes.map((row) => row.widthMm), [3, 3, 3])
  assert.deepEqual([3, 4, 5].map((width) => variant('Yellow', width, 6).diameterMm), [16.5, 16.5, 16.5])
  for (const width of [3, 4, 5]) {
    const profile = weddingBandProfile(width, 'classic-domed')
    assert.equal(Math.max(...profile.map(([axis]) => axis)) - Math.min(...profile.map(([axis]) => axis)), width)
    assert.equal(Math.min(...profile.map((point) => point[1])), 0)
    assert.ok(Math.abs(Math.max(...profile.map((point) => point[1])) - 1.55) < 1e-9)
  }
})

test('changing metal alters the same deterministic studio view', () => {
  const yellow = variant('Yellow', 4, 6)
  const white = variant('White', 4, 6)
  assert.deepEqual([yellow.widthMm, yellow.diameterMm], [white.widthMm, white.diameterMm])
  const first = renderWeddingBand(yellow)
  const second = renderWeddingBand(white)
  assert.deepEqual(first, renderWeddingBand(yellow))
  assert.notDeepEqual(first, second)
  assert.deepEqual(first.slice(0, 1024), second.slice(0, 1024))
})

test('switching widths preserves supported sizes and sparse rows limit availability', () => {
  assert.equal(defaultWeddingBandVariant('gold-wedding-band-classic-domed').id, 'classic-domed-band-yellow-3mm-us5')
  assert.equal(selectBandVariant(variants, { color: 'Yellow', widthMm: 3 }).sizeUs, 5)
  for (const widthMm of [3, 4, 5, 3, 5, 4]) {
    assert.equal(selectBandVariant(variants, { color: 'Yellow', widthMm, sizeUs: 6 }).sizeUs, 6)
  }
  const saved = weddingBandVariants('classic-domed', [
    { color: 'White', widthMm: 3, sizeUs: 7, weightGrams: 2 },
    { color: 'White', widthMm: 3, sizeUs: 7.5, weightGrams: 2 },
    { color: 'White', widthMm: 7, sizeUs: 7, weightGrams: 2 },
  ])
  assert.equal(saved.length, 1)
  assert.equal(defaultWeddingBandVariant('gold-wedding-band-classic-domed', [
    { color: 'White', widthMm: 3, sizeUs: 7, weightGrams: 2 },
  ]).id, saved[0].id)
  assert.equal(selectBandVariant(saved, { color: 'White', widthMm: 3, sizeUs: 6 }).sizeUs, 7)
  assert.equal(selectBandVariant(saved, { color: 'Yellow', widthMm: 3, sizeUs: 7 }), undefined)
  assert.equal(selectBandVariant(saved, { color: 'White', widthMm: 7, sizeUs: 7 }), undefined)
})

test('Flat uses its own level profile at all three view angles', () => {
  const flat = defaultWeddingBandVariant('gold-wedding-band-flat')
  assert.equal(flat.id, 'flat-band-yellow-3mm-us5')
  assert.equal(weddingBandVariants('flat').length, 48)
  assert.deepEqual(new Set(weddingBandProfile(3, 'flat').slice(5, 26).map((point) => point[1])), new Set([0.78]))
  const front = renderWeddingBand(flat, 'Front')
  const angled = renderWeddingBand(flat)
  const side = renderWeddingBand(flat, 'Side')
  assert.notDeepEqual(front, angled)
  assert.notDeepEqual(side, angled)
  assert.notDeepEqual(angled, renderWeddingBand(variant('Yellow', 3, 5)))
  assert.equal(defaultWeddingBandVariant('gold-wedding-band-milgrain'), undefined)
})
