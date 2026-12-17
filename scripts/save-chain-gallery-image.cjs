const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
async function main() {
  const [, , jobId, source] = process.argv;
  const manifest = JSON.parse(fs.readFileSync('docs/chain-gallery-jobs.json', 'utf8'));
  const job = manifest.jobs.find(job => job.id === jobId);
  if (!job) throw new Error('Unknown image job');
  const target = path.resolve(job.savedImage);
  const root = path.resolve('public/images/products') + path.sep;
  if (!target.startsWith(root)) throw new Error('Output must be within product images');
  if (fs.existsSync(target)) throw new Error('Image already exists; refusing to overwrite');
  const metadata = await sharp(source).metadata();
  if (!metadata.width || !metadata.height || metadata.width < 800 || metadata.height < 1000) throw new Error('Generated image is too small');
  await sharp(source).webp({quality: 90}).toFile(target);
  console.log(JSON.stringify({saved: job.savedImage, width: metadata.width, height: metadata.height}));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
