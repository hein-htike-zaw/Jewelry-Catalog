import { expect, test, type Page } from '@playwright/test'
import { products } from '../lib/products'
import { catalogPrice } from '../lib/catalog-price'
import { catalogProductSubcategory, catalogScopeHref } from '../lib/catalog-navigation'
import type { Product } from '../lib/products'
import { writeFile } from 'node:fs/promises'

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

const catalogRoutes = new Map<string, Product[]>()
for (const product of products) {
  const { collection, type } = product
  const subcategory = catalogProductSubcategory(product)
  for (const href of new Set([
    '/catalog', catalogScopeHref(collection),
    catalogScopeHref('All', type), catalogScopeHref(collection, type),
    ...(subcategory ? [catalogScopeHref(collection, type, subcategory)] : []),
  ])) {
    const records = catalogRoutes.get(href) ?? []
    records.push(product)
    catalogRoutes.set(href, records)
  }
}

test('populated catalog route contract', async ({ page }, info) => {
  test.setTimeout(180_000)
  const before = process.env.CATALOG_AUDIT_PHASE === 'before'
  const evidence = process.env.CATALOG_AUDIT_PHASE
  const matrix: Record<string, Record<string, boolean | string>> = {}
  const visualRoutes = [
    catalogScopeHref('Gold', 'Rings', "Men's"),
    catalogScopeHref('Gold', 'Pendants', 'Jesus Faces'),
    catalogScopeHref('Diamond', 'Chains', 'Fancy'),
    catalogScopeHref('Gold', 'Chains', 'Fancy'),
  ]
  for (const [href, records] of [...catalogRoutes].sort(([a], [b]) => a.localeCompare(b))) {
    await page.goto(href)
    const main = page.getByRole('main')
    const breadcrumb = main.getByRole('navigation', { name: 'Catalog breadcrumb' })
    const results = page.locator('#catalog-results')
    const cards = results.getByRole('link')
    const search = main.getByRole('searchbox', { name: 'Search catalog' })
    const filters = main.getByRole('button', { name: /^Filters(?: \(\d+\))?$/ })
    const goldLanding = href === catalogScopeHref('Gold')
    const toolbarException = href === '/catalog' || goldLanding
    const location = new URL(href, 'http://catalog.local')
    const category = location.searchParams.get('subcategory')
    const diamondChains = location.pathname === '/catalog/diamond-chains'
    const expectedParents = Number(diamondChains || location.searchParams.has('collection')) +
      Number(diamondChains || location.searchParams.has('type')) + Number(Boolean(category))
    const nav = main.locator('nav button[aria-pressed=true]')
    const active = category ? (await nav.allTextContents()).some((label) => label.trim() === category) : true
    const count = main.getByText(new RegExp(`^${records.length} designs?$`))
    const checks: Record<string, boolean | string> = matrix[href] = {
      breadcrumb: await breadcrumb.locator('[aria-current=page]').count() === 1 &&
        await breadcrumb.getByRole('link').count() === expectedParents,
      heading: await main.getByRole('heading', { level: 1 }).count() === 1,
      navigation: active,
      search: await search.isVisible(),
      filters: toolbarException ? (goldLanding ? 'Karat quick filter' : 'Search only') : await filters.isVisible(),
      drawer: toolbarException ? '—' : false,
      reset: toolbarException ? '—' : false,
      count: await count.isVisible(),
      cards: await cards.count() === Math.min(records.length, 12),
      images: await cards.first().locator('img').count() > 0 && await cards.first().locator('img').first().evaluate(
        (img: HTMLImageElement) => img.decode().then(() => img.naturalWidth > 0, () => false),
      ),
      pagination: records.length <= 12 ? '—' : await main.getByRole('button', { name: 'Next', exact: true }).isVisible(),
      empty: false,
      pricing: true,
      layout: await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    }
    for (const card of await cards.all()) {
      const url = await card.getAttribute('href')
      const slug = url ? new URL(url, 'http://catalog.local').pathname.split('/').at(-1) : undefined
      const product = records.find((item) => item.slug === slug)
      const price = product && catalogPrice(product)
      const labels = await card.getByText(/^(?:\$[\d,.]+|Price on request)$/).allTextContents()
      checks.pricing &&= Boolean(product) && (price ? labels.length === 1 && labels[0] === price.label : labels.length === 0)
    }
    if (visualRoutes.includes(href)) {
      const [headingBox, searchBox, cardsBox] = await Promise.all([
        main.getByRole('heading', { level: 1 }).boundingBox(), search.boundingBox(), cards.first().boundingBox(),
      ])
      checks.layout &&= Boolean(headingBox && searchBox && cardsBox &&
        headingBox.y < searchBox.y && searchBox.y + searchBox.height <= cardsBox.y)
      if (evidence) await page.screenshot({ path: info.outputPath(`${evidence}-${visualRoutes.indexOf(href)}.png`), animations: 'disabled' })
    }
    if (records.length > 12 && !before) {
      const pager = main.getByRole('navigation', { name: 'Catalog pagination' })
      const firstProduct = await cards.first().getAttribute('href')
      await pager.getByRole('button', { name: 'Next', exact: true }).click()
      checks.pagination = await pager.getByRole('button', { name: '2', exact: true }).getAttribute('aria-current') === 'page' &&
        await cards.first().getAttribute('href') !== firstProduct && await count.isVisible()
      await pager.getByRole('button', { name: 'Prev', exact: true }).click()
      checks.pagination &&= await cards.first().getAttribute('href') === firstProduct
    }
    if (await filters.isVisible() && await filters.isEnabled()) {
      await filters.click()
      const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
      const clear = drawer.getByRole('button', { name: 'Clear All', exact: true })
      const chipOption = (await drawer.locator('button[aria-pressed=false]:enabled').all())[0]
      const showResults = drawer.getByRole('button', { name: /Show Results/ })
      checks.drawer = await showResults.isVisible()
      checks.reset = await clear.isDisabled()
      if (chipOption) {
        await chipOption.click()
        checks.reset = await clear.isEnabled() && await drawer.getByRole('button', { name: /^Remove / }).count() > 0
        if (checks.reset) {
          await clear.click()
          checks.reset = await clear.isDisabled() && await count.isVisible()
        }
      }
      await page.keyboard.press('Escape')
      checks.drawer &&= !(await drawer.isVisible())
      if (!before) checks.drawer &&= await filters.evaluate((button) => button === document.activeElement)
      if (await drawer.isVisible()) await drawer.getByRole('button', { name: 'Close filters' }).click()
    } else if (!toolbarException && await filters.isVisible()) {
      const explained = await main.getByText('No filters are available for these designs.', { exact: true }).count() === 1
      checks.filters = explained ? 'Disabled with explanation' : false
      checks.drawer = checks.reset = '—'
    }
    await search.fill('no catalog match 93483')
    checks.empty = await results.getByText('Nothing matches', { exact: true }).isVisible() &&
      await main.getByText('0 designs', { exact: true }).isVisible()
    await search.fill('')
    checks.search &&= await count.isVisible()
  }
  const report = JSON.stringify(matrix, null, 2)
  await writeFile(info.outputPath('catalog-route-matrix.json'), report)
  if (!before) {
    expect(Object.entries(matrix).flatMap(([href, checks]) =>
      Object.entries(checks).filter(([, pass]) => pass === false).map(([name]) => `${href} — ${name}`))).toEqual([])
  }
})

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

test('only authorized Diamond and Lab Diamond prices are public', () => {
  const diamond = products.find(({ collection }) => collection === 'Diamond')!
  const variant = products.flatMap(({ variants }) => variants ?? [])[0]!
  for (const collection of ['Diamond', 'Lab Diamond', 'Gold', 'Watches'] as const) {
    const product = { ...diamond, collection, publicPriceUsd: 1234 }
    const allowed = collection === 'Diamond' || collection === 'Lab Diamond'
    expect(catalogPrice(product)?.label).toBe(allowed ? '$1,234.00' : undefined)
    expect(catalogPrice(product, { ...variant, publicPriceUsd: 1600 })?.label).toBe(allowed ? '$1,600.00' : undefined)
    expect(catalogPrice(product, { ...variant, publicPriceUsd: undefined })).toBeUndefined()
    expect(catalogPrice({ ...product, publicPriceUsd: undefined, estimatedPriceUsd: 800, demoPriceUsd: 700 })).toBeUndefined()
    expect(catalogPrice({ ...product, publicPriceUsd: Number.NaN })).toBeUndefined()
  }
})

test('mixed showroom, detail and related cards honor collection pricing', async ({ page }) => {
  const priceText = /^(?:Price on request|\$[\d,.]+)$/
  await page.goto('/catalog')
  for (const card of await page.locator('#catalog-results a[href^="/product/"]').all()) {
    const slug = (await card.getAttribute('href'))?.split('/').at(-1)?.split('?')[0]
    const product = products.find((item) => item.slug === slug)
    if (!product) throw new Error(`Unknown product card ${slug}`)
    const price = catalogPrice(product)
    if (price) await expect(card.getByText(price.label, { exact: true })).toBeVisible()
    else await expect(card.getByText(priceText)).toHaveCount(0)
  }
  for (const collection of ['Diamond', 'Lab Diamond', 'Gold']) {
    const product = products.find((item) => item.collection === collection && !catalogPrice(item))!
    await page.goto(`/product/${product.slug}`)
    await expect(page.getByRole('button', { name: 'Request Wholesale Quote' })).toBeVisible()
    await expect(page.getByText('Price on request', { exact: true })).toHaveCount(0)
    for (const card of await page.locator('main a[href^="/product/"]').all()) {
      const slug = (await card.getAttribute('href'))?.split('/').at(-1)?.split('?')[0]
      const related = products.find((item) => item.slug === slug)
      if (related && !catalogPrice(related)) await expect(card.getByText(priceText)).toHaveCount(0)
    }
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

test('the Diamond collection keeps product types in navigation rather than filters', async ({ page }) => {
  await page.goto(catalog('Diamond'))
  const navigation = page.getByRole('navigation', { name: 'Collection jewelry types' })
  await expect(navigation.getByRole('button', { name: 'Pendants', exact: true })).toBeVisible()
  await expect(navigation.getByRole('button', { name: 'Earrings', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /^Filters/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
  await expect(drawer.getByText('Product type', { exact: true })).toHaveCount(0)
  await expect(drawer.getByText('Karat', { exact: true })).toBeVisible()
})

test('natural diamond tennis chains show separate fixed designs', async ({ page }) => {
  await page.goto(catalog('Diamond'))
  await page.getByRole('navigation', { name: 'Collection jewelry types' }).getByRole('button', { name: 'Diamond Chains' }).click()
  await expect(page).toHaveURL(/\/catalog\/diamond-chains$/)
  await page.getByRole('navigation', { name: 'Diamond chain categories' }).getByRole('button', { name: 'Tennis', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Diamond Tennis Chains' })).toBeVisible()
  const results = page.locator('#catalog-results')
  await expect(results.locator('h3')).toHaveCount(10)
  await expect(results.getByText(/^\$[\d,.]+$/)).toHaveCount(0)
  for (const [color, specs] of [['Yellow', '18″ · 5.00 ctw'], ['White', '16″ · 3.00 ctw'], ['Rose', '20″ · 7.00 ctw']]) {
    await expect(results.getByRole('link').filter({ has: page.getByRole('heading', { name: `${color} Gold Diamond Tennis Chain`, exact: true }) })).toContainText(specs)
  }
  for (const [design, specs] of [
    ['Bezel-Set', '17″ · 4.00 ctw'],
    ['Graduated', '19″ · 8.00 ctw'],
    ['Round & Baguette', '18″ · 6.00 ctw'],
  ]) {
    await expect(results.getByRole('link', { name: new RegExp(design) })).toContainText(specs)
  }
  await results.getByRole('link').filter({ has: page.getByRole('heading', { name: 'White Gold Diamond Tennis Chain', exact: true }) }).click()
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Length") + dd')).toHaveText('16″')
  await expect(details.locator('dt:text-is("Total Carat Weight") + dd')).toHaveText('3.00 ctw')
  await expect(page.getByRole('button', { name: 'Request Wholesale Quote' })).toBeVisible()
  await expect(page.getByRole('group', { name: 'Length', exact: true })).toHaveCount(0)
  await expectImage(page, 'main')
  const mainPhoto = page.getByRole('img', { name: /White Gold Diamond Tennis Chain — / })
  await expect(mainPhoto).toHaveCSS('object-fit', 'cover')
  await expect(mainPhoto).toHaveAttribute('src', /white-gold-bust-reference/)
  await page.getByRole('button', { name: 'On model' }).click()
  await expect(mainPhoto).toHaveAttribute('src', /tennis-chain-white-gold-lifestyle-reference/)
  await expect.poll(() => mainPhoto.evaluate((photo: HTMLImageElement) => photo.complete && photo.naturalWidth > 0)).toBe(true)
  await page.getByRole('button', { name: 'Flat view with clasp' }).click()
  await expect(mainPhoto).toHaveAttribute('src', /white-gold-reference/)
  await page.getByRole('navigation', { name: 'Catalog breadcrumb' }).getByRole('link', { name: 'Tennis', exact: true }).click()
  await expect(page).toHaveURL(/diamond-chains\?subcategory=Tennis$/)
})

test('natural diamond chain detail galleries show each design on a model', async ({ page }) => {
  const chains = products.filter(({ collection, type }) => collection === 'Diamond' && type === 'Chains')
  for (const chain of chains) {
    await page.goto(`/product/${chain.slug}`)
    await page.getByRole('button', { name: 'On model', exact: true }).click()
    const photo = page.getByRole('img', { name: `${chain.name} — On model`, exact: true })
    await expect(photo).toHaveAttribute('src', /(?:-on-model\.webp|-lifestyle-reference\.png)/)
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
  }
})

test('natural diamond Miami Cuban chains are separate 14K listings', async ({ page }) => {
  await page.goto('/catalog/diamond-chains')
  await page.getByRole('navigation', { name: 'Diamond chain categories' }).getByRole('button', { name: 'Miami Cuban', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Diamond Miami Cuban Chains' })).toBeVisible()
  const results = page.locator('#catalog-results')
  await expect(results.locator('h3')).toHaveCount(3)
  await expect(results.getByText(/^\$[\d,.]+$/)).toHaveCount(0)
  for (const [color, specs] of [['White', '20″ · 6.00 ctw'], ['Yellow', '22″ · 9.00 ctw']]) {
    await expect(results.getByRole('link', { name: new RegExp(`14K ${color} Gold Diamond Miami Cuban Chain`) })).toContainText(specs)
  }
  await results.getByRole('link', { name: /14K White Gold Diamond Miami Cuban Chain/ }).click()
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Karat") + dd')).toHaveText('14K Gold')
  await expect(page.getByRole('button', { name: 'Request Wholesale Quote' })).toBeVisible()
  await expect(details.locator('dt:text-is("Stone Material") + dd')).toHaveText('Natural Diamond')
  await expect(page.getByRole('group', { name: 'Length', exact: true })).toHaveCount(0)
  await expectImage(page, 'main')
  await page.getByRole('button', { name: 'On model' }).click()
  const photo = page.getByRole('img', { name: /14K White Gold Diamond Miami Cuban Chain — On model/ })
  await expect(photo).toHaveAttribute('src', /miami-cuban-chain-white-gold-lifestyle-reference/)
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
})

test('10K reference-sheet chains appear in their categories without undocumented dimensions', async ({ page }) => {
  for (const [category, count] of [['Tennis', 4], ['Miami Cuban', 1], ['Fancy', 4]] as const) {
    await page.goto('/catalog/diamond-chains')
    await page.getByRole('button', { name: /^Filters/ }).click()
    const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
    await drawer.getByRole('button', { name: '10K', exact: true }).click()
    await drawer.getByRole('button', { name: 'Show Results (9)' }).click()
    await page.getByRole('navigation', { name: 'Diamond chain categories' }).getByRole('button', { name: category, exact: true }).click()
    const results = page.locator('#catalog-results')
    await expect(results.getByRole('heading', { name: /^10K / })).toHaveCount(count)
    await expect(results).not.toContainText(/ctw|\d+″/)
  }
  await page.locator('#catalog-results').getByRole('link', { name: /Diamond Heart Station Chain/ }).click()
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Karat") + dd')).toHaveText('10K Gold')
  await expect(details.locator('dt:text-is("Metal Color") + dd')).toHaveText('White & Rose Gold')
  await expect(details.getByText(/^(?:Weight|Length|Total Carat Weight)$/)).toHaveCount(0)
  await expectImage(page, 'main')
})

test('Diamond Fancy chains can be filtered by metal color', async ({ page }) => {
  await page.goto('/catalog/diamond-chains?subcategory=Fancy')
  await page.getByRole('button', { name: 'Filters', exact: true }).click()
  await page.getByRole('button', { name: 'Two-Tone', exact: true }).click()
  await page.getByRole('button', { name: 'Show Results (3)', exact: true }).click()
  await expect(page.locator('#catalog-results h3')).toHaveCount(3)
  await expect(page.getByRole('heading', { name: /Paperclip/ })).toHaveCount(0)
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

test('two-tone Jesus Face pendant size cards update weight and preserve the side view', async ({ page }) => {
  for (const [slug, mediumWeight, largeWeight] of [
    ['gold-pendant-jesus-two-tone', '4.7g', '6.1g'],
    ['gold-pendant-jesus-two-tone-cz', '5.0g', '6.5g'],
  ]) {
    await page.goto(`/product/${slug}`)
    const cards = page.getByRole('region', { name: 'Pendant size' })
    await expect(cards.getByRole('button', { pressed: true })).toHaveText(`Medium${mediumWeight}`)
    const details = page.getByRole('region', { name: 'Product details' })
    await expect(details.locator('dt')).toHaveText(['Karat', 'Metal Color', 'Weight'])
    await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText(mediumWeight)
    await cards.getByRole('button', { name: /Large/ }).click()
    await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText(largeWeight)
    await page.getByRole('button', { name: 'Side view reference', exact: true }).click()
    await expect(page.locator('main img[src*="side-reference"]').last()).toBeVisible()
    await page.getByRole('button', { name: 'Request Wholesale Quote' }).click()
    await expect(page.getByRole('dialog')).toContainText(`Large · ${largeWeight}`)
  }
})

test('Plain Cross uses fixed pendant details with a compact weight', async ({ page }) => {
  await page.goto('/product/gold-pendant-plain-cross')
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt')).toHaveText(['Karat', 'Metal Color', 'Weight'])
  await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText('2.0g')
  await expect(page.getByRole('group', { name: 'Pendant size' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Compare sizes' })).toHaveCount(0)
  await expectImage(page, 'main')
  await page.getByRole('button', { name: 'Request Wholesale Quote' }).click()
  const quote = page.getByRole('dialog', { name: 'Plain Cross Pendant' })
  await expect(quote).not.toContainText(/Small|Medium|Large|reference weight/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Request Wholesale Quote' })).toBeFocused()
})

test('legacy Jesus Head pendants show weights without selecting a size', async ({ page }) => {
  for (const [slug, weight] of [
    ['gold-pendant-jesus-head-sculpted', '3.8g'],
    ['gold-pendant-jesus-head-framed', '4.5g'],
  ]) {
    await page.goto(`/product/${slug}`)
    const details = page.getByRole('region', { name: 'Product details' })
    await expect(details.getByText('Dimensions', { exact: true })).toHaveCount(0)
    await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText(weight)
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
  await expect(page.getByRole('button', { name: /^Filters/ })).toBeVisible()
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

test('fixed pendant details show karat, color and recorded weight', async ({ page }) => {
  await page.goto('/product/cross-pendant-14k')
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Weight") + dd')).toHaveText('4.8g')
  await expect(details.locator('dt')).toHaveText(['Karat', 'Metal Color', 'Weight'])
  await expect(details).not.toContainText(/Dimensions|28 mm|18 mm|varies by|chain not included/i)
})

test('Jesus Faces opens its product grid without a nested style row', async ({ page }) => {
  await page.goto(catalog('Gold', 'Pendants'))
  const categories = page.getByRole('navigation', { name: 'Gold pendant categories' })
  await categories.getByRole('button', { name: 'Jesus Faces', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Gold Jesus Face Pendants' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Pendant style' })).toHaveCount(0)
  await expect(page.locator('#catalog-results').getByRole('heading', { name: 'Two-Tone Jesus Face Pendant', exact: true })).toBeVisible()
  await expect(page.locator('#catalog-results').getByRole('heading', { name: 'Two-Tone CZ Jesus Face Pendant', exact: true })).toBeVisible()
  await page.locator('#catalog-results').getByRole('link', { name: /Sculpted Jesus Head Pendant/ }).click()
  const breadcrumb = page.getByRole('navigation', { name: 'Catalog breadcrumb' })
  await expect(breadcrumb.getByRole('link', { name: 'Pendants', exact: true })).toBeVisible()
  await breadcrumb.getByRole('link', { name: 'Jesus Faces', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Gold Jesus Face Pendants' })).toBeVisible()
})

test('Gold Pendants uses recorded karat, color and stone options in the shared drawer', async ({ page }) => {
  await page.goto(catalog('Gold', 'Pendants', 'Jesus Faces'))
  await page.getByRole('button', { name: /^Filters/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
  await expect(drawer.getByRole('button', { name: '14K', exact: true })).toBeVisible()
  await expect(drawer.getByRole('button', { name: '10K', exact: true })).toBeVisible()
  await drawer.getByRole('button', { name: 'Two-Tone', exact: true }).click()
  await drawer.getByRole('button', { name: 'Cubic zirconia (CZ)', exact: true }).click()
  await drawer.getByRole('button', { name: /Show Results \(1\)/ }).click()
  await expect(page.locator('#catalog-results h3')).toHaveText('Two-Tone CZ Jesus Face Pendant')
})

test('Gold Pendants 10K filter finds the new Jesus Face and Cross designs', async ({ page }) => {
  await page.goto(catalog('Gold', 'Pendants'))
  await page.getByRole('button', { name: /^Filters/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Catalog filters' })
  await drawer.getByRole('button', { name: '10K', exact: true }).click()
  await drawer.getByRole('button', { name: /Show Results \(2\)/ }).click()
  const results = page.locator('#catalog-results')
  await expect(results.getByRole('heading', { name: '10K Classic Jesus Face Pendant' })).toBeVisible()
  await expect(results.getByRole('heading', { name: '10K Polished Cross Pendant' })).toBeVisible()
  await results.getByRole('link', { name: /10K Classic Jesus Face Pendant/ }).click()
  const details = page.getByRole('region', { name: 'Product details' })
  await expect(details.locator('dt:text-is("Karat") + dd')).toHaveText('10K Gold')
  await expectImage(page, 'main')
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
