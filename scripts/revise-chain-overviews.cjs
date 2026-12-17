const fs = require('node:fs');
const file = 'docs/chain-gallery-jobs.json';
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
const corrections = {
  'miami-cuban-solid-yellow-overview': 'The current photo has FOUR necklaces. Add the missing fifth necklace as a separate layer between the third and outermost chains.',
  'cuban-curb-solid-regular-yellow-overview': 'The current photo has FOUR necklaces. Add the missing fifth necklace as a separate layer between the third and outermost chains.',
  'franco-solid-rose-plain-overview': 'The current photo has SIX necklaces. Remove one middle necklace and evenly space the remaining five layers.',
  'paperclip-solid-yellow-plain-overview': 'The current photo has FOUR necklaces. Add the missing fifth necklace as a separate layer between the third and outermost chains.',
};
for (const job of manifest.jobs) {
  if (!corrections[job.id] || job.savedImage.includes('-v2.webp')) continue;
  job.references[0] = job.savedImage;
  job.savedImage = job.savedImage.replace('.webp', '-v2.webp');
  job.prompt = `Use case: precise-object-edit. Correct ONLY the number of necklace layers in image 1. ${corrections[job.id]} Final image MUST show EXACTLY FIVE complete, separate necklaces, never four or six. Widths top to bottom: 2, 3, 4, 5, 6mm, progressively wider, at distinct descending drapes (16, 18, 20, 22, 24 inches). Keep the exact same bust, scale, background, lighting, gold color and chain link pattern as image 1; image 2 is a supporting link-pattern reference. Do not change the style. Count the five individual U-shaped curves before finishing. No text, labels, numbers or props. Portrait 4:5 wholesale jewelry photography.`;
}
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
console.log('Four overview layer-count corrections queued as version 2.');
