const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const manifestFile = 'docs/chain-gallery-jobs.json';
function buildManifest() {
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync('lib/products.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function('module', 'exports', source)(module, module.exports);
  const patterns = {
    'rope-chain-14k': 'ROPE chain: dense continuously twisting spiral of interlocking rounded gold links. Regular cut is smoothly polished. Diamond-Cut has bright crisp flattened facets on the spiral; solid diamond-cut is the pineapple cut. Never Figaro links.',
    'franco-chain-14k': 'FRANCO chain: dense interwoven V-shaped chevron links. Solid is a rounded cylindrical Franco cross section; Hollow is a square cross section. Two-Tone adds white gold accents to the selected yellow or rose gold base; plain White has no yellow accents. Never curb or Figaro links.',
    'cuban-link-chain-14k': 'MIAMI CUBAN chain: tightly interlocking thick rounded oval curb links, compact densely packed symmetrical silhouette. Smooth high polish, no stones. Never elongated Figaro links.',
    'cuban-curb-chain-14k': 'CUBAN CURB chain: polished flattened interlocking oval curb links. Pavé means small patterned WHITE-TONED patches on the link faces only, with the remainder of each link smooth YELLOW gold; no stones. Regular Two-Tone has yellow-and-white gold link faces. Never diamond-encrusted or all-over texture, never Figaro links.',
    'box-link-chain-14k': 'BOX LINK chain: continuous articulated geometric square box-shaped links, solid construction. Fine rounded box-link necklace like reference. Never Franco chevrons, curb or Figaro links.',
    'paperclip-chain-14k': 'PAPERCLIP chain: repeating identical elongated rectangular oval open links, all the same length, alternating orientation. Smooth polished solid yellow gold. Never three-short-one-long Figaro pattern.',
  };
  const jobs = [];
  for (const product of module.exports.products.filter(p => patterns[p.slug])) {
    const box = product.slug === 'box-link-chain-14k';
    const widths = box ? [0.8, 1, 1.5, 2] : [2, 3, 4, 5, 6];
    const lengths = box ? [16, 18, 20, 22] : [16, 18, 20, 22, 24, 26];
    const variants = product.variants || [{ construction: 'Solid', color: 'Yellow', finish: 'Plain', image: product.image }];
    for (const variant of variants) {
      const key = variant.id || [product.style.toLowerCase(), variant.construction.toLowerCase(), variant.cut?.toLowerCase(), variant.color.toLowerCase(), variant.finish.toLowerCase()].filter(Boolean).join('-');
      const variantText = `${variant.construction} construction, ${variant.color} gold, ${variant.finish} finish${variant.cut ? ', ' + variant.cut + ' cut' : ''}${variant.surface ? ', ' + variant.surface + ' gold surface' : ''}${variant.profile ? ', ' + variant.profile + ' cross section' : ''}`;
      const common = `Use case: precise-object-edit. Photorealistic wholesale jewelry fit-guide photo, portrait 4:5. Image 1 is the exact BUST/FRAMING/DRAPE reference: preserve its matte charcoal black tall necklace bust, ivory background, front camera angle, lighting, crop and scale. Do not move or resize the bust. Image 2 is ONLY the chain DESIGN/COLOR/FINISH reference, not composition. Replace every Figaro chain with this requested style: ${patterns[product.slug]} Selected variant: ${variantText}. Match image 2's link design, gold color and finish faithfully. Keep continuous necklace ends hidden behind the neck. Hollow construction must not have visible cutaway sections or holes through the link walls. No gemstones, pendants, loose ends, text, numbers, measurements, logos, hands, watermarks or props. Approximate visual fit guide, not calibrated measurement photography.`;
      const overviewPath = `public/images/products/${key}-neck-assortment.webp`;
      jobs.push({ id: `${key}-overview`, productSlug: product.slug, variantKey: key, variant: { ...variant, image: undefined, gallery: undefined, sizeGuide: undefined }, overview: true, widthsMm: widths, lengthsInches: lengths, savedImage: overviewPath, references: ['public/images/products/figaro-solid-neck-assortment-v2.webp', 'public' + (variant.image || product.image)], prompt: `${common} Create ${widths.length} separate layered necklaces on the SAME bust, widths TOP TO BOTTOM: ${widths.join(', ')} mm. ${box ? 'Four fine chains, lengths 16, 18, 20, 22 inches, respectively. The widest is only 2mm: keep ALL chains delicate and fine, never chunky.' : 'Five chains, lengths 16, 18, 20, 22, 24 inches, respectively, like the five reference layers.'} Distinct smoothly descending U-shaped drapes without crossing or tangling. Each successive chain has visibly larger links, but the neck stays the same size. No text baked into the photo.` });
      for (const width of widths) for (const length of lengths) {
        const pilot = product.slug === 'rope-chain-14k' && variant.construction === 'Solid' && variant.cut === 'Regular' && variant.color === 'Yellow' && width === 3 && length === 20;
        jobs.push({ id: `${key}-${width}mm-${length}in`, productSlug: product.slug, variantKey: key, overview: false, widthMm: width, lengthInches: length, savedImage: pilot ? 'public/images/products/rope-solid-regular-yellow-3mm-20in-guide.webp' : `public/images/products/${key}-${width}mm-${length}in-guide.webp`, references: [`public/images/products/figaro-solid-4mm-${length}in-guide.webp`, 'public' + (variant.image || product.image)], prompt: `${common} Exactly ONE necklace, ${width} mm outside width, ${length} inches length. Keep the reference's EXACT U-shaped necklace centerline, lowest point and drape for this same ${length}-inch length. Change only chain design and link scale: requested ${width}mm width is ${width / 4} times the 4mm reference width. Scale individual link dimensions proportionally to this outside width. Never keep Figaro links. Do not add a second chain or comparison. ${box ? 'This is a very fine delicate box necklace, max 2mm, never chunky.' : ''}` });
      }
    }
  }
  return { mode: 'built-in imagegen', widthsMm: [2, 3, 4, 5, 6], lengthsInches: [16, 18, 20, 22, 24, 26], boxWidthsMm: [0.8, 1, 1.5, 2], boxLengthsInches: [16, 18, 20, 22], jobs };
}

if (!fs.existsSync(manifestFile)) fs.writeFileSync(manifestFile, JSON.stringify(buildManifest(), null, 2) + '\n');
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const pending = manifest.jobs.filter(job => !fs.existsSync(job.savedImage));
const requestedJob = process.argv.find(arg => arg.startsWith('--job='))?.split('=')[1];
if (requestedJob) {
  const job = manifest.jobs.find(job => job.id === requestedJob);
  if (!job) throw new Error('Unknown image job');
  console.log(JSON.stringify(job));
} else if (process.argv.includes('--ids')) {
  console.log(JSON.stringify(pending.map(job => job.id)));
} else if (process.argv.includes('--pending')) {
  const count = Number(process.argv.find(arg => arg.startsWith('--limit='))?.split('=')[1] || 6);
  const slug = process.argv.find(arg => arg.startsWith('--product='))?.split('=')[1];
  const kind = process.argv.find(arg => arg.startsWith('--kind='))?.split('=')[1];
  console.log(JSON.stringify(pending.filter(j => (!slug || j.productSlug === slug) && (!kind || j.overview === (kind === 'overview'))).slice(0, count)));
} else {
  console.log(JSON.stringify({ total: manifest.jobs.length, saved: manifest.jobs.length - pending.length, pending: pending.length, products: [...new Set(manifest.jobs.map(j => j.productSlug))].map(slug => ({ slug, total: manifest.jobs.filter(j => j.productSlug === slug).length, pending: pending.filter(j => j.productSlug === slug).length })) }, null, 2));
}
