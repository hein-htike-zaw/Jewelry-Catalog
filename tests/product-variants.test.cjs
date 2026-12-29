const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function load(file, localRequire) {
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', code)(module, module.exports, localRequire);
  return module.exports;
}
const { products, collections, getRelated } = load('lib/products.ts');
const { variantAxes, variantAxisOptions, selectVariantAxis, variantColorOptions, chainVariantColor, chainVariantReference, matchingChainVariants } = load('lib/product-variants.ts');
const { defaultSizeView, findSizeView } = load('lib/product-size-guide.ts');
const product = slug => products.find(item => item.slug === slug);

test('Gold ring filters combine style tags, shape, setting and gold color on one design', () => {
  const { matchesGoldRingFilters, ringStyleTags, goldRingStoneMaterial } = load('lib/gold-ring-catalog.ts');
  const base = product('gold-cz-engagement-round-solitaire');
  const designs = [
    { ...base, slug: 'oval-solitaire', diamondShape: 'Oval', settingType: 'Prong', ringStyleTags: ['Solitaire', 'Hidden Halo'] },
    { ...base, slug: 'emerald-solitaire', diamondShape: 'Emerald', settingType: 'Bezel', ringStyleTags: ['Solitaire'] },
    { ...base, slug: 'oval-bezel', diamondShape: 'Oval', settingType: 'Bezel', ringStyleTags: ['Solitaire', 'Accents'] },
    { ...base, slug: 'round-halo', diamondShape: 'Round', settingType: 'Prong', ringStyleTags: ['Halo'] },
  ];
  const filters = { style: 'Solitaire', shapes: [], settings: [], colors: [] };
  const match = selection => designs.filter(item => matchesGoldRingFilters(item, selection));
  assert.equal(match(filters).length, 3);
  assert.equal(match({ ...filters, shapes: ['Oval'] }).length, 2);
  assert.deepEqual(match({ ...filters, shapes: ['Oval'], settings: ['Bezel'] }).map(item => item.slug), ['oval-bezel']);
  assert.deepEqual(match({ ...filters, shapes: ['Oval'], settings: ['Bezel'], colors: ['White'] }), []);
  assert.deepEqual(match({ ...filters, style: 'Hidden Halo' }).map(item => item.slug), ['oval-solitaire']);
  const engagement = products.filter(item => item.collection === 'Gold' && item.subcategory === 'Engagement');
  assert.equal(engagement.length, 6);
  assert.ok(engagement.every(item => item.diamondShape && item.settingType && ringStyleTags(item).length && goldRingStoneMaterial(item).includes('CZ')));
  assert.equal(engagement.filter(item => matchesGoldRingFilters(item, { ...filters, style: 'All' })).length, 6);
  const plain = product('gold-wedding-band-classic-domed');
  assert.equal(matchesGoldRingFilters(plain, { ...filters, style: 'All', materials: ['Plain Gold (No Stones)'] }), true);
  assert.equal(matchesGoldRingFilters(base, { ...filters, materials: ['Plain Gold (No Stones)'] }), false);
  assert.equal(matchesGoldRingFilters(base, { ...filters, materials: ['Cubic zirconia (CZ)'] }), true);
  assert.equal(matchesGoldRingFilters({ ...base, specs: [{ label: 'Stone', value: 'Ruby' }] }, { ...filters, materials: ['Other Gemstones'] }), true);
  assert.equal(matchesGoldRingFilters({ ...base, specs: [{ label: 'Stone', value: 'By inquiry' }] }, { ...filters, materials: ['Other Gemstones'] }), false);
  const gemstoneDesigns = products.filter(item => item.slug.startsWith('gold-gemstone-'));
  assert.equal(gemstoneDesigns.length, 3);
  for (const item of gemstoneDesigns) {
    assert.equal(item.subcategory, 'Fancy');
    assert.deepEqual(ringStyleTags(item), ['Gemstone']);
    assert.equal(matchesGoldRingFilters(item, { ...filters, style: 'Gemstone', materials: ['Other Gemstones'] }), true);
    assert.equal(item.gallery.length, 3);
    assert.ok(item.gallery.every(image => fs.existsSync(path.join('public', image))));
  }
  const fancy = products.filter(item => item.collection === 'Gold' && item.type === 'Rings' && item.subcategory === 'Fancy');
  assert.deepEqual(new Set(fancy.flatMap(ringStyleTags)), new Set(['Gemstone', 'Infinity', 'Heart']));
  for (const style of ['Infinity', 'Heart']) {
    const designs = fancy.filter(item => matchesGoldRingFilters(item, { ...filters, style }));
    assert.equal(designs.length, 2);
    assert.ok(designs.every(item => item.gallery.length === 3 && item.gallery.every(image => fs.existsSync(path.join('public', image)))));
  }
});

test('related products prioritize ring category and style within the same collection', () => {
  const rings = products.filter(item => item.type === 'Rings' && item.collection === 'Gold');
  for (const ring of rings) {
    const recommendations = getRelated(ring);
    assert.equal(recommendations.length, 3);
    assert.ok(recommendations.every(item => item.type === 'Rings' && item.collection === 'Gold' && item.slug !== ring.slug));
    const category = ring.goldCategory ?? ring.subcategory;
    const sameCategory = rings.filter(item => item.slug !== ring.slug && (item.goldCategory ?? item.subcategory) === category);
    assert.ok(recommendations.slice(0, Math.min(3, sameCategory.length)).every(item => (item.goldCategory ?? item.subcategory) === category));
  }
  const anklet = products.find(item => item.collection === 'Gold' && item.type === 'Anklets');
  assert.deepEqual(getRelated(anklet), []);
});

test('Figaro has all 60 sizes, starts on a comparison, and has no straight-chain gallery', () => {
  const figaro = product('figaro-chain-14k');
  assert.equal(figaro.chainDisplay.maxLengthInches, 26);
  const images = new Set();
  for (const variant of figaro.variants) {
    assert.equal(variant.sizeGuide.approximate, true);
    assert.ok(variant.sizeGuide.overviewImage);
    assert.ok(fs.existsSync(path.join('public', variant.sizeGuide.overviewImage)));
    assert.deepEqual(variant.gallery, [variant.sizeGuide.overviewImage]);
    assert.equal(defaultSizeView(variant).widthMm, 4);
    assert.equal(defaultSizeView(variant).lengthInches, 20);
    assert.equal(variant.sizeGuide.views.length, 30);
    for (const width of [2, 3, 4, 5, 6]) {
      for (const length of [16, 18, 20, 22, 24, 26]) {
        const view = findSizeView(variant, width, length);
        assert.ok(variant.sizeGuide.views.includes(view));
        assert.equal(view.widthMm, width);
        assert.equal(view.lengthInches, length);
        images.add(view.image);
        assert.ok(fs.existsSync(path.join('public', view.image)), `Missing size photo: ${view.image}`);
      }
    }
    assert.equal(findSizeView(variant, 7, 20), undefined);
    assert.equal(findSizeView(variant, 4, 17), undefined);
  }
  assert.equal(images.size, 60);
});

test('all selectors return stored variants and expose only compatible colors', () => {
  for (const item of products.filter(item => item.variants?.length)) {
    const keys = item.variants.map(variant => JSON.stringify([variant.karat ?? item.karat, variant.construction, variant.cut, variant.surface, variant.color, variant.finish]));
    assert.equal(new Set(keys).size, keys.length, `Duplicate combinations: ${item.slug}`);
    for (const selected of item.variants) {
      for (const axis of variantAxes) {
        for (const value of variantAxisOptions(item.variants, selected, axis)) {
          const next = selectVariantAxis(item.variants, selected, axis, value);
          assert.ok(item.variants.includes(next));
          assert.equal(next[axis], value);
          for (const option of variantColorOptions(item.variants, next)) {
            assert.ok(variantAxes.every(key => option[key] === next[key]));
          }
        }
      }
    }
  }
});

test('Cuban curb pavé is a gold finish, preserved across solid/hollow', () => {
  const curb = product('cuban-curb-chain-14k');
  assert.equal(curb.diamondType, 'None');
  assert.ok(curb.variants.every(variant => variant.cut === undefined));
  const pave = selectVariantAxis(curb.variants, curb.variants[0], 'surface', 'Pavé');
  const hollow = selectVariantAxis(curb.variants, pave, 'construction', 'Hollow');
  assert.equal(hollow.surface, 'Pavé');
  assert.equal(hollow.color, 'Yellow');
  assert.equal(variantColorOptions(curb.variants, hollow).length, 1);
  assert.ok(curb.variants.every(variant => variant.finish === 'Plain'));
  assert.deepEqual(new Set(curb.variants.filter(variant => variant.construction === 'Solid').map(variant => variant.color)), new Set(['Yellow', 'White']));
  assert.ok(curb.variants.filter(variant => variant.construction === 'Hollow').every(variant => variant.color === 'Yellow'));
  const white = curb.variants.find(variant => variant.color === 'White');
  assert.equal(selectVariantAxis(curb.variants, white, 'construction', 'Hollow').color, 'Yellow');
  assert.equal(findSizeView(white, 3, 20), undefined);
});

test('Miami white cannot persist into hollow; Figaro has no extra colors; box has no hollow', () => {
  const miami = product('cuban-link-chain-14k');
  const white = miami.variants.find(variant => variant.color === 'White');
  assert.equal(white.construction, 'Solid');
  const hollow = selectVariantAxis(miami.variants, white, 'construction', 'Hollow');
  assert.equal(hollow.color, 'Yellow');
  assert.equal(variantColorOptions(miami.variants, hollow).length, 1);
  assert.ok(product('figaro-chain-14k').variants.every(variant => variant.color === 'Yellow'));
  const box = product('box-link-chain-14k');
  assert.deepEqual(variantAxisOptions(box.variants, box.variants[0], 'construction'), ['Solid']);
  assert.equal(selectVariantAxis(box.variants, box.variants[0], 'construction', 'Hollow'), undefined);
  assert.deepEqual(new Set(box.variants.map(variant => variant.color)), new Set(['Yellow', 'White', 'Rose']));
});

test('rope and Franco rules survive the generalized selector', () => {
  const rope = product('rope-chain-14k');
  const diamond = rope.variants.find(variant => variant.cut === 'Diamond-Cut' && variant.construction === 'Solid');
  const hollow = selectVariantAxis(rope.variants, diamond, 'construction', 'Hollow');
  assert.equal(hollow.cut, 'Diamond-Cut');
  assert.equal(hollow.color, 'Yellow');
  const franco = product('franco-chain-14k');
  assert.ok(!franco.variants.some(variant => variant.color === 'White' && variant.finish === 'Two-Tone'));
  assert.ok(franco.variants.filter(variant => variant.karat !== '10K').every(variant => variant.profile === (variant.construction === 'Solid' ? 'Round' : 'Square')));
  assert.equal(collections.find(item => item.name === 'Gold').count, products.filter(item => item.collection === 'Gold').length);
});

test('completed chain galleries use confirmed sizes and only saved images', () => {
  for (const item of products.filter(p => p.type === 'Chains' && p.chainDisplay)) {
    const box = item.slug === 'box-link-chain-14k';
    const widths = box ? [0.8, 1, 1.5, 2] : [2, 3, 4, 5, 6];
    const lengths = box ? [16, 18, 20, 22] : [16, 18, 20, 22, 24, 26];
    assert.deepEqual(item.chainDisplay.widthsMm, widths);
    assert.equal(item.chainDisplay.maxLengthInches, box ? 22 : 26);
    assert.equal(item.image, item.variants[0].sizeGuide.overviewImage);
    for (const variant of item.variants.filter(variant => variant.karat !== '10K')) {
      assert.deepEqual([...new Set(variant.sizeGuide.views.map(v => v.widthMm))], widths);
      assert.deepEqual([...new Set(variant.sizeGuide.views.map(v => v.lengthInches))], lengths);
      assert.equal(variant.sizeGuide.views.length, widths.length * lengths.length);
      assert.ok(fs.existsSync(path.join('public', variant.sizeGuide.overviewImage)));
      const seen = new Set();
      for (const view of variant.sizeGuide.views) {
        if (!variant.sizeGuide.referenceNote) assert.ok(!seen.has(view.image), `Reused size image: ${view.image}`);
        seen.add(view.image);
        assert.ok(fs.existsSync(path.join('public', view.image)), `Missing: ${view.image}`);
      }
    }
  }
});

test('image manifest covers 24 variants, 678 size photos and 24 overviews without unsupported sizes', () => {
  const { jobs } = JSON.parse(fs.readFileSync('docs/chain-gallery-jobs.json', 'utf8'));
  assert.equal(jobs.length, 702);
  assert.equal(jobs.filter(j => j.overview).length, 24);
  assert.equal(new Set(jobs.map(j => j.savedImage)).size, 702);
  assert.equal(new Set(jobs.map(j => j.id)).size, 702);
  for (const job of jobs.filter(j => !j.overview)) {
    const box = job.productSlug === 'box-link-chain-14k';
    assert.ok((box ? [0.8, 1, 1.5, 2] : [2, 3, 4, 5, 6]).includes(job.widthMm));
    assert.ok((box ? [16, 18, 20, 22] : [16, 18, 20, 22, 24, 26]).includes(job.lengthInches));
    for (const reference of job.references) assert.ok(fs.existsSync(reference), reference);
  }
});


test('Gold Chains matches color, construction and cut on the same offered variant', () => {
  const miami = product('cuban-link-chain-14k');
  assert.deepEqual(matchingChainVariants(miami.variants, {
    constructions: ['Hollow'], colors: ['White'],
  }), []);
  const matches = matchingChainVariants(miami.variants, {
    constructions: ['Solid', 'Hollow'], colors: ['White', 'Yellow'], cuts: ['Regular'],
  });
  assert.equal(matches.length, 5);
  const [white] = matchingChainVariants(miami.variants, { colors: ['White'] });
  assert.equal(chainVariantColor(white), 'White');
  assert.strictEqual(miami.variants.find(variant => chainVariantReference(variant) === chainVariantReference(white)), white);
  assert.ok(fs.existsSync(path.join('public', white.image)));
  assert.deepEqual(matchingChainVariants([{ ...white, availabilityByInquiry: true }]), []);

  const curb = product('cuban-curb-chain-14k');
  assert.deepEqual(matchingChainVariants(curb.variants, { colors: ['Two-Tone'], cuts: ['Regular'] }), []);
  const [curbWhite] = matchingChainVariants(curb.variants, { colors: ['White'], constructions: ['Solid'] });
  assert.equal(curbWhite.color, 'White');
  assert.deepEqual(matchingChainVariants(curb.variants, { colors: ['White'], constructions: ['Hollow'] }), []);
  assert.deepEqual(matchingChainVariants(curb.variants, { colors: ['Two-Tone'], cuts: ['Diamond-Cut'] }), []);
});


test('Franco chain Rose Two-Tone stays distinct from Yellow Two-Tone', () => {
  const franco = product('franco-chain-14k');
  const rose = matchingChainVariants(franco.variants, { colors: ['Rose Two-Tone'] });
  assert.equal(rose.length, 1);
  assert.equal(rose[0].color, 'Rose');
  assert.equal(rose[0].finish, 'Two-Tone');
  assert.ok(matchingChainVariants(franco.variants, { colors: ['Two-Tone'] }).every(variant => variant.color === 'Yellow'));
});


test('Franco ID finish changes never present the plain size photo as two-tone', () => {
  for (const slug of ['franco-id-bracelet-14k', 'franco-child-id-bracelet-14k']) {
    const bracelet = product(slug);
    for (const construction of ['Solid', 'Hollow']) {
      const plain = bracelet.variants.find(variant => variant.construction === construction && variant.finish === 'Plain');
      const twoTone = bracelet.variants.find(variant => variant.construction === construction && variant.finish === 'Two-Tone');
      const { widthMm, lengthInches } = plain.sizeGuide.views.at(-1);
      assert.ok(findSizeView(plain, widthMm, lengthInches, bracelet.sizeGuide)?.image);
      assert.equal(findSizeView(twoTone, widthMm, lengthInches, bracelet.sizeGuide), undefined);
      assert.equal(defaultSizeView(twoTone, bracelet.sizeGuide), undefined);
      assert.deepEqual(twoTone.sizeGuide.views.map(({ widthMm, lengthInches }) => [widthMm, lengthInches]),
        plain.sizeGuide.views.map(({ widthMm, lengthInches }) => [widthMm, lengthInches]));
      assert.deepEqual([...new Set(plain.sizeGuide.views.map(view => view.lengthInches))], bracelet.lengths.map(parseFloat));
    }
  }
});

test('Cuban bracelet resolves every supported size to a box-clasp reference image', () => {
  const cuban = product('cuban-bracelet');
  assert.equal(cuban.sizeGuide.views.length, 4);
  assert.match(findSizeView(undefined, 7, 8, cuban.sizeGuide).image, /yellow-7mm-8in-reference/);
  assert.equal(cuban.sizeGuide.overviewImage, cuban.image);
  for (const variant of cuban.variants) {
    assert.equal(variant.sizeGuide.views.length, 4);
    assert.equal(new Set(variant.sizeGuide.views.map(view => view.image)).size, 4);
    assert.ok(fs.existsSync(path.join('public', variant.sizeGuide.overviewImage)));
    for (const view of variant.sizeGuide.views) {
      assert.match(view.image, new RegExp(variant.color.toLowerCase()));
      assert.ok(fs.existsSync(path.join('public', view.image)));
      assert.equal(findSizeView(variant, view.widthMm, view.lengthInches).image, view.image);
    }
  }
});

test('Miami Cuban Bracelet publishes only its supported karat, construction and color combinations', () => {
  const { publishedLinkConfigurations } = load(
    'lib/gold-link-catalog.ts', () => load('lib/product-variants.ts'),
  );
  const bracelet = product('cuban-bracelet');
  assert.equal(bracelet.karat, '10K');
  assert.deepEqual(publishedLinkConfigurations(bracelet).map(({ karat, construction, color }) => [karat, construction, color]), [
    ['10K', 'Solid', 'Yellow'],
    ['10K', 'Hollow', 'Yellow'],
    ['14K', 'Solid', 'Yellow'],
    ['14K', 'Solid', 'White'],
    ['14K', 'Hollow', 'Yellow'],
  ]);
  assert.ok(bracelet.variants.every(variant => variant.referenceNote.includes('Visual size reference')));
  assert.match(bracelet.variants.find(variant => variant.color === 'White').image, /white-assortment-reference/);
});


test('shared Gold link facets use published configurations and intersect on one variant', () => {
  const { linkFilterOptions, matchesLinkConfiguration, publishedLinkConfigurations } = load(
    'lib/gold-link-catalog.ts', () => load('lib/product-variants.ts'),
  );
  const chains = products.filter(item => item.collection === 'Gold' && item.type === 'Chains');
  const bracelets = products.filter(item => item.collection === 'Gold' && item.type === 'Bracelets');
  assert.deepEqual(linkFilterOptions(chains.flatMap(publishedLinkConfigurations)).karat, ['10K', '14K']);
  assert.deepEqual(linkFilterOptions(bracelets.flatMap(publishedLinkConfigurations)).karat, ['10K', '14K']);
  assert.ok(linkFilterOptions(chains.flatMap(publishedLinkConfigurations)).finish.includes('Pavé'));
  const fixed = linkFilterOptions(publishedLinkConfigurations(product('evil-eye-bracelet-14k')));
  assert.ok(Object.values(fixed).every(options => options.length < 2));
  const miami = publishedLinkConfigurations(product('cuban-link-chain-14k'));
  assert.ok(!miami.some(configuration => matchesLinkConfiguration(configuration, {
    karat: ['14K'], construction: ['Hollow'], color: ['White'], finish: [],
  })));
  const variants = publishedLinkConfigurations(product('franco-id-bracelet-14k'));
  const match = variants.find(configuration => matchesLinkConfiguration(configuration, {
    karat: ['14K'], construction: ['Hollow'], color: ['Two-Tone'], finish: [],
  }));
  assert.equal(match.variant.finish, 'Two-Tone');
  assert.equal(match.variant.construction, 'Hollow');
});

test('Gold link facets disable combinations that have no matching published configuration', () => {
  const { publishedLinkConfigurations, supportsLinkFilterOption } = load(
    'lib/gold-link-catalog.ts', () => load('lib/product-variants.ts'),
  );
  const configurations = products.filter(item => item.collection === 'Gold' && item.type === 'Chains').flatMap(publishedLinkConfigurations);
  const white10K = { karat: ['10K'], construction: [], color: ['White'], finish: [] };
  assert.equal(supportsLinkFilterOption(configurations, white10K, 'construction', 'Solid'), true);
  assert.equal(supportsLinkFilterOption(configurations, white10K, 'construction', 'Hollow'), false);
  const hollow10K = { ...white10K, construction: ['Hollow'], color: ['Yellow'] };
  assert.equal(supportsLinkFilterOption(configurations, hollow10K, 'color', 'White'), false);
  assert.equal(supportsLinkFilterOption(configurations, hollow10K, 'color', 'Yellow'), true);
  assert.equal(supportsLinkFilterOption(configurations, { ...hollow10K, construction: ['Solid', 'Hollow'] }, 'color', 'White'), true);
  const solidWhite14K = { karat: ['14K'], construction: ['Solid'], color: ['White'], finish: [] };
  assert.equal(supportsLinkFilterOption(configurations, solidWhite14K, 'finish', 'Regular'), true);
  assert.equal(supportsLinkFilterOption(configurations, solidWhite14K, 'finish', 'Diamond-Cut'), false);
  assert.equal(supportsLinkFilterOption(configurations, solidWhite14K, 'finish', 'Pavé'), false);
  const solidYellow14K = { ...solidWhite14K, color: ['Yellow'] };
  assert.equal(supportsLinkFilterOption(configurations, solidYellow14K, 'finish', 'Diamond-Cut'), true);
  assert.equal(supportsLinkFilterOption(configurations, solidYellow14K, 'finish', 'Pavé'), true);
});

test('pictured bracelet colors do not establish confirmed offerings', () => {
  const { publishedLinkConfigurations } = load(
    'lib/gold-link-catalog.ts', () => load('lib/product-variants.ts'),
  );
  for (const slug of ['franco-bracelet', 'rope-bracelet', 'paperclip-bracelet', 'cuff-bracelet', 'gucci-puff-bracelet']) {
    const bracelet = product(slug);
    assert.equal(bracelet.picturedGoldColor, 'Yellow');
    assert.ok(publishedLinkConfigurations(bracelet).every(configuration => configuration.color === undefined));
  }
  const bangle = product('bangle-bracelet');
  assert.deepEqual(bangle.bangleSizes, [15, 16, 17, 18, 19]);
  assert.equal(publishedLinkConfigurations(bangle)[0].karat, '14K');
  assert.equal(publishedLinkConfigurations(bangle)[0].color, 'Yellow');
});


test('Miami 10K offers yellow solid and hollow with labeled reference previews', () => {
  const { publishedLinkConfigurations, matchesLinkConfiguration } = load(
    'lib/gold-link-catalog.ts', () => load('lib/product-variants.ts'),
  );
  const designs = products.filter(item => item.name === 'Miami Cuban Link Chain');
  assert.equal(designs.length, 1);
  const configurations = publishedLinkConfigurations(designs[0]);
  const ten = configurations.filter(configuration => matchesLinkConfiguration(configuration, {
    karat: ['10K'], construction: [], color: [], finish: [],
  }));
  assert.deepEqual(ten.map(({ construction }) => construction), ['Solid', 'Hollow']);
  assert.ok(ten.every(({ color, variant }) => color === 'Yellow' && variant.referenceNote));
  for (const { construction, variant } of ten) {
    const reference = configurations.find(config => config.karat === '14K' && config.construction === construction && config.color === 'Yellow').variant;
    assert.notStrictEqual(variant.sizeGuide, reference.sizeGuide);
    assert.deepEqual(variant.sizeGuide.views, reference.sizeGuide.views);
    assert.equal(variant.sizeGuide.approximate, true);
  }
  assert.equal(configurations.filter(({ karat }) => karat === '14K').length, 3);
});


test('10K Franco supports Solid Yellow, Solid White and Hollow Yellow only', () => {
  const franco = product('franco-chain-14k');
  const ten = franco.variants.filter(variant => variant.karat === '10K');
  assert.deepEqual(ten.map(({ construction, color }) => [construction, color]), [
    ['Solid', 'Yellow'], ['Solid', 'White'], ['Hollow', 'Yellow'],
  ]);
  for (const variant of ten) {
    const reference = franco.variants.find(option =>
      option.karat !== '10K' && option.construction === variant.construction &&
      option.color === variant.color && option.finish === variant.finish);
    assert.deepEqual(variant.sizeGuide.views, reference.sizeGuide.views);
    assert.notStrictEqual(variant.sizeGuide, reference.sizeGuide);
  }
  const hollow = selectVariantAxis(ten, ten[1], 'construction', 'Hollow');
  assert.deepEqual(variantColorOptions(ten, hollow).map(({ color }) => color), ['Yellow']);
  assert.ok(ten.every(variant => variant.sizeGuide?.approximate && variant.referenceNote && fs.existsSync(path.join('public', variant.image))));
});

test('catalog attribute selections use OR within groups and AND on one configuration', () => {
  const { matchesCatalogAttributes } = load('lib/catalog-filtering.ts');
  const rows = [
    { shape: 'Round', karat: '14K', color: 'Yellow', setting: 'Prong' },
    { shape: 'Oval', karat: '14K', color: 'White', setting: 'Bezel' },
    { shape: 'Oval', karat: '10K', color: 'Yellow', setting: 'Bezel' },
  ];
  const selection = { shape: ['Round', 'Oval'], karat: ['14K'], color: ['Yellow'] };
  assert.deepEqual(rows.filter(row => matchesCatalogAttributes(row, selection)), [rows[0]]);
  assert.equal(rows.some(row => matchesCatalogAttributes(row, { ...selection, setting: ['Bezel'] })), false);
});

test('catalog scope changes retain supported combinations and discard incompatible values', () => {
  const { compatibleCatalogSelections } = load('lib/catalog-filtering.ts');
  const rows = [{ karat: '14K', color: 'Yellow', construction: 'Solid' },
    { karat: '10K', color: 'White', construction: 'Hollow' }];
  const keys = ['karat', 'construction', 'color'];
  assert.deepEqual(compatibleCatalogSelections(rows, { karat: ['14K'], color: ['White', 'Yellow'], stone: ['CZ'] }, keys),
    { karat: ['14K'], color: ['Yellow'] });
  assert.deepEqual(compatibleCatalogSelections(rows, { karat: ['14K'], color: ['White'], construction: ['Hollow'] }, keys),
    { karat: ['14K'] });
  assert.deepEqual(compatibleCatalogSelections(rows, { karat: ['10K', '14K'] }, keys),
    { karat: ['10K', '14K'] });
});

test('Plain Cross retains its internal size references', () => {
  const cross = product('gold-pendant-plain-cross');
  assert.ok(!cross.showPendantSizeCards);
  assert.deepEqual(cross.pendantSizes.map(({ label }) => label), ['Small', 'Medium', 'Large']);
  assert.equal(cross.pendantSizes.find(({ id }) => id === cross.defaultPendantSizeId).label, 'Medium');
  for (const size of cross.pendantSizes) {
    assert.ok(size.mockMeasurements);
    assert.ok(fs.existsSync(path.join('public', size.referenceImage)));
    assert.equal(size.referenceScale, size.heightMm / cross.pendantSizes.at(-1).heightMm);
  }
});

test('Only the two-tone Jesus Face pendants show size cards', () => {
  const configurable = products.filter(({ showPendantSizeCards }) => showPendantSizeCards);
  assert.deepEqual(configurable.map(({ slug }) => slug), ['gold-pendant-jesus-two-tone', 'gold-pendant-jesus-two-tone-cz']);
  for (const pendant of configurable) {
    assert.deepEqual(pendant.pendantSizes.map(({ label }) => label), ['Small', 'Medium', 'Large']);
    assert.equal(pendant.defaultPendantSizeId, 'medium');
    assert.ok(pendant.pendantSizes.every(({ heightMm }) => heightMm == null));
  }
});
