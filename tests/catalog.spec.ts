import { expect, test, type Page } from '@playwright/test'
import { products } from '../lib/products'

function catalog(collection: string, type?: string, subcategory?: string) {
  const params = new URLSearchParams({ collection })
  if (type) params.set('type', type)
  if (subcategory) params.set('subcategory', subcategory)
  return `/catalog?${params}`
}

async function expectImage(page: Page, region: string) {
  const image = page.locator(region).locator('img:not([aria-hidden="true"])').first()
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
}

test('showroom and every collection render products without horizontal viewport overflow', async ({ page }) => {
  const paths = ['/catalog', ...new Set(products.map(({ collection }) => catalog(collection)))]
  for (const path of paths) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('#catalog-results h3').first()).toBeVisible()
    await expectImage(page, '#catalog-results')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth))
  }
})

test('ring, pendant, earring and Lab Diamond category navigation stays visible', async ({ page }) => {
  for (const [collection, type, category, style] of [
    ['Gold', 'Rings', 'Engagement', 'Solitaire'],
    ['Gold', 'Pendants', 'Saints', 'Saint Michael'],
    ['Gold', 'Earrings', 'Hoops', 'Classic Hoops'],
    ['Lab Diamond', 'Rings', 'Wedding Band', 'Half Eternity'],
  ]) {
    await page.goto(catalog(collection, type))
    const categories = page.getByRole('navigation', { name: /categories$/ }).last()
    const all = categories.getByRole('button', { name: `All ${type}`, exact: true })
    await expect(all).toHaveAttribute('aria-pressed', 'true')
    const tab = categories.getByRole('button', { name: category, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-pressed', 'true')
    const styleCard = page.getByRole('navigation', { name: / style$/ }).getByRole('button', { name: style, exact: true })
    await expect(styleCard.locator('img')).toHaveCount(1)
    await styleCard.click()
    await expect(styleCard).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#catalog-results h3').first()).toBeVisible()
    await all.click()
    await expect(page.getByRole('navigation', { name: / style$/ })).toHaveCount(0)
    await expect(all).toHaveAttribute('aria-pressed', 'true')
  }
})

test('chain filters match one configuration and catalog Back restores filters', async ({ page }) => {
  await page.goto(catalog('Gold', 'Chains'))
  const trigger = page.getByRole('button', { name: /^Filters/ })
  await trigger.click()
  const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
  await expect(drawer.getByRole('button', { name: 'Close filters' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(drawer.getByRole('button', { name: /Show Results/ })).toBeFocused()
  await drawer.getByRole('button', { name: '10K', exact: true }).click()
  await drawer.getByRole('button', { name: 'White', exact: true }).click()
  await expect(drawer.getByRole('button', { name: 'Hollow', exact: true })).toBeDisabled()
  await drawer.getByRole('button', { name: /Show Results/ }).click()
  await expect(trigger).toBeFocused()
  await page.locator('#catalog-results').getByRole('link', { name: /Franco/ }).first().click()
  await expect(page).toHaveURL(/variant=.*10k/i)
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  const chips = page.getByRole('list', { name: 'Active filters' })
  await expect(chips.getByRole('button', { name: /Remove 10K/ })).toBeVisible()
  await expect(chips.getByRole('button', { name: /Remove White/ })).toBeVisible()
})

test('multi-select filters and search remain independent of the selected category', async ({ page }) => {
  await page.goto(catalog('Gold', 'Chains', 'Assorted'))
  const search = page.getByRole('searchbox', { name: 'Search catalog' })
  await search.fill('Franco')
  await page.getByRole('button', { name: /^Filters/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
  const ten = drawer.getByRole('button', { name: '10K', exact: true })
  const fourteen = drawer.getByRole('button', { name: '14K', exact: true })
  await ten.click()
  await fourteen.click()
  await expect(ten).toHaveAttribute('aria-pressed', 'true')
  await expect(fourteen).toHaveAttribute('aria-pressed', 'true')
  await expect(drawer.getByRole('button', { name: /Show Results \(1\)/ })).toBeVisible()
  await drawer.getByRole('button', { name: 'Clear All', exact: true }).click()
  await drawer.getByRole('button', { name: /Show Results/ }).click()
  await expect(search).toHaveValue('Franco')
  await expect(page).toHaveURL(/subcategory=Assorted/)
  await expect(page.locator('#catalog-results h3')).toHaveText('Franco Chain')
})

test('Plain Cross size, reference image, specifications and quote stay synchronized', async ({ page }) => {
  await page.goto('/product/gold-pendant-plain-cross')
  const compare = page.getByRole('region', { name: 'Compare sizes' })
  await expect(compare.getByRole('button', { name: /Medium/ })).toHaveAttribute('aria-pressed', 'true')
  await compare.getByRole('button', { name: /Large/ }).click()
  await expect(page.getByRole('button', { name: 'Large', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Large · Scaled design reference')).toBeVisible()
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.getByText('2.8 g reference weight', { exact: true })).toBeVisible()
  await expect(compare.getByRole('button', { name: /Small.*1\.4 g reference weight/ })).toBeVisible()
  await expect(compare).toContainText('Photos show relative size for reference')
  await expect(page.locator('main')).not.toContainText(/\b\d+(?:\.\d+)?\s*mm\b/i)
  await expectImage(page, 'main')
  await page.getByRole('button', { name: 'Request Wholesale Quote' }).click()
  const quote = page.getByRole('dialog', { name: 'Plain Cross Pendant' })
  await expect(quote.getByText('Large · 2.8 g reference weight')).toBeVisible()
  await expect(quote).not.toContainText(/\b\d+(?:\.\d+)?\s*mm\b/i)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Request Wholesale Quote' })).toBeFocused()
})

test('legacy Jesus Head pendants leave size and weight unselected', async ({ page }) => {
  for (const slug of ['gold-pendant-jesus-head-sculpted', 'gold-pendant-jesus-head-framed']) {
    await page.goto(`/product/${slug}`)
    const details = page.getByRole('region', { name: 'Product details' })
    await expect(details.getByText('Dimensions', { exact: true })).toHaveCount(0)
    await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText('By inquiry')
    await expect(details).not.toContainText(/varies by|20 mm|2\.5 g|3\.0 g/i)
    await expect(page.getByRole('group', { name: 'Pendant size' })).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Compare sizes' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Request Wholesale Quote' }).click()
    await expect(page.getByRole('dialog')).not.toContainText(/20 mm|2\.5 g|3\.0 g/)
  }
})

test('Crosses opens the product grid and Sunburst is reachable under Symbols & Charms', async ({ page }) => {
  await page.goto(catalog('Gold', 'Pendants'))
  const categories = page.getByRole('navigation', { name: 'Gold pendant categories' })
  await categories.getByRole('button', { name: 'Crosses', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Gold Cross Pendants' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Pendant style' })).toHaveCount(0)
  await expect(page.locator('#catalog-results').getByRole('heading', { name: 'Plain Cross Pendant' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Filters/ })).toHaveCount(0)
  const search = page.getByRole('searchbox', { name: 'Search catalog' })
  await search.fill('Crucifix')
  await expect(page.locator('#catalog-results h3')).toHaveText('Crucifix Pendant')
  await search.clear()
  await categories.getByRole('button', { name: 'Symbols & Charms', exact: true }).click()
  await page.locator('#catalog-results').getByRole('link', { name: /Sunburst Medallion Pendant/ }).click()
  const breadcrumb = page.getByRole('navigation', { name: 'Catalog breadcrumb' })
  await breadcrumb.getByRole('link', { name: 'Symbols & Charms' }).click()
  await expect(page.locator('#catalog-results').getByRole('heading', { name: 'Sunburst Medallion Pendant' })).toBeVisible()
})

test('fixed Gold Pendant details keep recorded weight and bail information without overall dimensions', async ({ page }) => {
  await page.goto('/product/cross-pendant-14k')
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText('4.8 g')
  await expect(details.locator('dt:text-is("Bail") + dd')).toHaveText('4 mm')
  await expect(details).not.toContainText(/Dimensions|28 mm|18 mm|varies by/i)
  await expect(details).toContainText('Pendant only — chain not included')
})

test('fixed detail pages use recorded specification rows and keep their product images', async ({ page }) => {
  for (const [collection, type] of [['Gold', 'Pendants'], ['Diamond', 'Earrings'], ['Lab Diamond', 'Rings'], ['Watches', 'Timepieces']]) {
    const product = products.find((item) => item.collection === collection && item.type === type &&
      !item.pendantSizes?.length && item.ringType !== 'Wedding Band')
    if (!product) throw new Error(`Missing test record for ${collection} ${type}`)
    await page.goto(`/product/${product.slug}`)
    await expect(page.getByRole('heading', { name: product.name, level: 1 })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Product details' }).locator('dt').first()).toBeVisible()
    await expectImage(page, 'main')
    await expect(page.getByRole('region', { name: 'Compare sizes' })).toHaveCount(0)
  }
})

test('wedding band and bracelet variants keep a single selected size', async ({ page }) => {
  await page.goto('/product/gold-wedding-band-classic-domed')
  const ringSizes = page.getByRole('group', { name: 'US ring size' })
  await ringSizes.getByRole('button', { name: '6', exact: true }).click()
  await expect(ringSizes.getByRole('button', { pressed: true })).toHaveText('6')
  await ringSizes.getByRole('button', { name: '7', exact: true }).click()
  await expect(ringSizes.getByRole('button', { pressed: true })).toHaveText('7')

  await page.goto('/product/cuban-bracelet')
  const widths = page.getByRole('group', { name: 'Width', exact: true })
  await widths.getByRole('button', { name: '4 mm', exact: true }).click()
  const lengths = page.getByRole('group', { name: 'Length', exact: true })
  await expect(lengths.getByRole('button', { pressed: true })).toHaveCount(1)
  await lengths.getByRole('button', { name: '8"', exact: true }).click()
  await expect(lengths.getByRole('button', { pressed: true })).toHaveText('8"')
  await expect(page.locator('main img[src*="miami-cuban-bracelet"][src*="4mm-8in"]').last()).toBeVisible()
})

test('catalog image references resolve to local files', async ({ request }) => {
  const { catalogPhotoSource } = await import('../lib/catalog-photo')
  const images = [...new Set(products.flatMap((product) =>
    [product.image, ...(product.gallery ?? [])].map(catalogPhotoSource),
  ))]
  for (let index = 0; index < images.length; index += 12) {
    await Promise.all(images.slice(index, index + 12).map(async (path) => {
      const response = await request.head(path)
      expect(response.ok(), path).toBe(true)
      expect(response.headers()['content-type'], path).toMatch(/^image\//)
    }))
  }
})
