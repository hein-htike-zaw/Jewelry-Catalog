# Chain gallery rollout

Extend Figaro's assortment-first gallery, independent width/length controls, construction/color/finish switching, comparison reset, 2 mm → 16 inch shortcut, and hover magnifier to the other Gold chains.

## Scope

There are 24 additional existing chain variants: Miami Cuban (3), Cuban Curb (5), Box Link (3), Rope (6), Franco (6), and Paperclip (one solid yellow style, currently without explicit variant records).

The confirmed scope is 678 individual photos and 24 overview photos: 702 assets. Preserve existing variant restrictions, including plain white Franco only, round solid versus square hollow Franco, and localized Cuban Curb pavé gold finish with no stones.

The user confirmed 2, 3, 4, 5, 6 mm and 16, 18, 20, 22, 24, 26 inches for every style except Box Link. Box Link uses 0.8, 1, 1.5, 2 mm and 16, 18, 20, 22 inches. These replace the previous catalog ranges. Do not reference missing images.

`docs/chain-gallery-jobs.json` stores every built-in imagegen prompt, reference, variant mapping and destination. `node scripts/chain-gallery-manifest.cjs` reports saved and pending assets. `node scripts/publish-chain-galleries.cjs` connects only complete product galleries. All six chain styles are complete and connected. Four overview images have version-2 corrections to show exactly five layers.

## Saved pilot

Built-in imagegen created `public/images/products/rope-solid-regular-yellow-3mm-20in-guide.webp`. This pilot is the 3 mm / 20 inch view for solid regular yellow Rope.

The pilot uses the existing Figaro solid 4 mm / 20 inch guide as the bust, framing and drape reference, and the existing regular Rope catalog image as the chain-pattern reference. Generated fit guides are approximate, not calibrated measurements.
